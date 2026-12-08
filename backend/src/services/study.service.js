import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { validateCheckin } from "../validation.js";
import { resolveSubject } from "./subject.service.js";

export const createStudyService = (checkins, subjects) => ({
  recommendations: () =>
    JSON.parse(
      readFileSync(
        new URL(
          "../../../frontend/public/assets/data/recomendacoes-estudo.json",
          import.meta.url,
        ),
        "utf8",
      ),
    ),
  listCheckins: checkins.list,
  async createCheckin(body) {
    const fields = validateCheckin(body);
    return checkins.create({
      id: randomUUID(),
      ...fields,
      ...(await resolveSubject(fields, subjects)),
      createdAt: new Date().toISOString(),
    });
  },
});
