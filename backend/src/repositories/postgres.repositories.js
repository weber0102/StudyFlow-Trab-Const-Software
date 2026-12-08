import { normalizedKey } from "./subject.repository.js";

export function createPostgresRepositories(database) {
  const all = async (sql, values = []) =>
    (await database.query(sql, values)).rows;
  const one = async (sql, values = []) => (await all(sql, values))[0];
  const subjectColumns =
    'id, name, created_at AS "createdAt", updated_at AS "updatedAt"';
  const taskSelect = `SELECT t.id, t.title, s.name AS subject, t.subject_id AS "subjectId",
    t.description, to_char(t.due_date, 'YYYY-MM-DD') AS "dueDate", t.priority, t.status,
    t.created_at AS "createdAt", t.updated_at AS "updatedAt"
    FROM tasks t JOIN subjects s ON s.id = t.subject_id`;
  const checkinSelect = `SELECT c.id, c.subject_id AS "subjectId", s.name AS subject,
    c.minutes, c.note, c.created_at AS "createdAt" FROM checkins c JOIN subjects s ON s.id = c.subject_id`;
  const subjects = {
    list: () =>
      all(`SELECT ${subjectColumns} FROM subjects ORDER BY created_at, id`),
    get: (id) =>
      one(`SELECT ${subjectColumns} FROM subjects WHERE id = $1`, [id]),
    findByName: (name) =>
      one(`SELECT ${subjectColumns} FROM subjects WHERE name_key = $1`, [
        normalizedKey(name),
      ]),
    create: (subject) =>
      one(
        `INSERT INTO subjects(id, name, name_key, created_at) VALUES ($1,$2,$3,$4) RETURNING ${subjectColumns}`,
        [
          subject.id,
          subject.name,
          normalizedKey(subject.name),
          subject.createdAt,
        ],
      ),
    update: (subject) =>
      one(
        `UPDATE subjects SET name=$1, name_key=$2, updated_at=$3 WHERE id=$4 RETURNING ${subjectColumns}`,
        [
          subject.name,
          normalizedKey(subject.name),
          subject.updatedAt,
          subject.id,
        ],
      ),
    remove: (id) => database.query("DELETE FROM subjects WHERE id=$1", [id]),
    hasDependents: async (id) =>
      Boolean(
        await one(
          "SELECT 1 FROM tasks WHERE subject_id=$1 UNION ALL SELECT 1 FROM checkins WHERE subject_id=$1 LIMIT 1",
          [id],
        ),
      ),
  };
  const tasks = {
    list: () => all(`${taskSelect} ORDER BY t.created_at, t.id`),
    get: (id) => one(`${taskSelect} WHERE t.id=$1`, [id]),
    findDuplicate: (task, excludedId = null) =>
      one(
        "SELECT id FROM tasks WHERE title_key=$1 AND subject_id=$2 AND due_date=$3 AND ($4::uuid IS NULL OR id<>$4::uuid)",
        [normalizedKey(task.title), task.subjectId, task.dueDate, excludedId],
      ),
    async create(task) {
      await database.query(
        "INSERT INTO tasks(id,title,title_key,subject_id,description,due_date,priority,status,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
        [
          task.id,
          task.title,
          normalizedKey(task.title),
          task.subjectId,
          task.description,
          task.dueDate,
          task.priority,
          task.status,
          task.createdAt,
        ],
      );
      return tasks.get(task.id);
    },
    async update(task) {
      await database.query(
        "UPDATE tasks SET title=$1,title_key=$2,subject_id=$3,description=$4,due_date=$5,priority=$6,status=$7,updated_at=$8 WHERE id=$9",
        [
          task.title,
          normalizedKey(task.title),
          task.subjectId,
          task.description,
          task.dueDate,
          task.priority,
          task.status,
          task.updatedAt,
          task.id,
        ],
      );
      return tasks.get(task.id);
    },
    remove: (id) => database.query("DELETE FROM tasks WHERE id=$1", [id]),
  };
  const checkins = {
    list: () => all(`${checkinSelect} ORDER BY c.created_at DESC, c.id DESC`),
    async create(checkin) {
      await database.query(
        "INSERT INTO checkins(id,subject_id,minutes,note,created_at) VALUES ($1,$2,$3,$4,$5)",
        [
          checkin.id,
          checkin.subjectId,
          checkin.minutes,
          checkin.note,
          checkin.createdAt,
        ],
      );
      return one(`${checkinSelect} WHERE c.id=$1`, [checkin.id]);
    },
  };
  return { subjects, tasks, checkins };
}
