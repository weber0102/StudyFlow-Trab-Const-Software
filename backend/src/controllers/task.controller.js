export const createTaskController = (service) => ({
  list: async (request, response) => response.json(await service.list()),
  get: async (request, response) =>
    response.json(await service.get(request.params.id)),
  async create(request, response) {
    const task = await service.create(request.body);
    response.location(`/api/tarefas/${task.id}`).status(201).json(task);
  },
  update: async (request, response) =>
    response.json(await service.update(request.params.id, request.body)),
  async remove(request, response) {
    await service.remove(request.params.id);
    response.status(204).end();
  },
});
