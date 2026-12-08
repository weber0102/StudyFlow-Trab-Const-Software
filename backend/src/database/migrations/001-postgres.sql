CREATE TABLE subjects (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 60),
  name_key TEXT NOT NULL UNIQUE CHECK(length(name_key) > 0),
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ
);

CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  title TEXT NOT NULL CHECK(length(btrim(title)) BETWEEN 3 AND 100),
  title_key TEXT NOT NULL CHECK(length(title_key) > 0),
  description TEXT NOT NULL DEFAULT '' CHECK(length(description) <= 500),
  due_date DATE NOT NULL,
  priority TEXT NOT NULL CHECK(priority IN ('alta', 'media', 'baixa')),
  status TEXT NOT NULL DEFAULT 'pendente' CHECK(status IN ('pendente', 'concluida')),
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ,
  UNIQUE(title_key, subject_id, due_date)
);
CREATE INDEX tasks_subject_idx ON tasks(subject_id);

CREATE TABLE checkins (
  id UUID PRIMARY KEY,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  minutes INTEGER NOT NULL CHECK(minutes BETWEEN 1 AND 600),
  note TEXT NOT NULL DEFAULT '' CHECK(length(note) <= 180),
  created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX checkins_subject_idx ON checkins(subject_id);
