import * as projectService from '../services/project.service.js';

export async function list(_req, res, next) {
  try {
    res.json(await projectService.listProjects());
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    res.status(201).json(await projectService.createProject(req.data.body));
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    res.json(await projectService.updateProject(req.data.params.id, req.data.body));
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await projectService.deleteProject(req.data.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function assignMembers(req, res, next) {
  try {
    res.json(await projectService.assignMembers(req.data.params.id, req.data.body.userIds));
  } catch (err) {
    next(err);
  }
}
