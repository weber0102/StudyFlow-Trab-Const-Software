import { Router } from "express";

export const createStudyRouter = (service) => {
  const router = Router();
  router.get("/recomendacoes", (request, response) =>
    response.json(service.recommendations()),
  );
  router.get("/checkins", async (request, response) =>
    response.json(await service.listCheckins()),
  );
  router.post("/checkins", async (request, response) =>
    response.status(201).json(await service.createCheckin(request.body)),
  );
  return router;
};
