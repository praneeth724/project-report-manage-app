import * as reportService from '../services/report.service.js';

export async function create(req, res, next) {
  try {
    res.status(201).json(await reportService.createReport(req.user.id, req.data.body));
  } catch (err) {
    next(err);
  }
}

export async function listMine(req, res, next) {
  try {
    res.json(await reportService.listMyReports(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    res.json(await reportService.getReport(req.user, req.data.params.id));
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    res.json(await reportService.updateReport(req.user.id, req.data.params.id, req.data.body));
  } catch (err) {
    next(err);
  }
}

export async function submit(req, res, next) {
  try {
    res.json(await reportService.submitReport(req.user.id, req.data.params.id));
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await reportService.deleteReport(req.user.id, req.data.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
