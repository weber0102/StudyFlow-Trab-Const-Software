import { createContext, useContext, useState } from "react";
import { useResource } from "../hooks/useResource.js";
import { subjectsApi, tasksApi } from "../services/api.js";

const StudyContext = createContext(null);
export function StudyProvider({ children }) {
  const tasks = useResource(tasksApi.list, true, []);
  const subjects = useResource(subjectsApi.list, true, []);
  const [notice, setNotice] = useState("");
  const saveTask = async (fields, id) => {
    const saved = id
      ? await tasksApi.update(id, fields)
      : await tasksApi.create(fields);
    tasks.update((items) =>
      id
        ? items.map((item) => (item.id === id ? saved : item))
        : [...items, saved],
    );
    return saved;
  };
  const removeTask = async (id) => {
    await tasksApi.remove(id);
    tasks.update((items) => items.filter((item) => item.id !== id));
    return true;
  };
  const saveSubject = async (name, id) => {
    const saved = id
      ? await subjectsApi.update(id, name)
      : await subjectsApi.create(name);
    subjects.update((items) =>
      id
        ? items.map((item) => (item.id === id ? saved : item))
        : [...items, saved],
    );
    if (id)
      tasks.update((items) =>
        items.map((item) =>
          item.subjectId === id ? { ...item, subject: saved.name } : item,
        ),
      );
    return saved;
  };
  const removeSubject = async (id) => {
    await subjectsApi.remove(id);
    subjects.update((items) => items.filter((item) => item.id !== id));
    return true;
  };
  return (
    <StudyContext.Provider
      value={{
        tasks,
        subjects,
        saveTask,
        removeTask,
        saveSubject,
        removeSubject,
        notice,
        notify: setNotice,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}
export const useStudy = () => useContext(StudyContext);
