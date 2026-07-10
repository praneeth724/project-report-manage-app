import * as userService from '../services/user.service.js';

export async function list(_req, res, next) {
  try {
    res.json(await userService.listUsers());
  } catch (err) {
    next(err);
  }
}

export async function updateRole(req, res, next) {
  try {
    res.json(await userService.updateRole(req.user, req.data.params.id, req.data.body.role));
  } catch (err) {
    next(err);
  }
}
