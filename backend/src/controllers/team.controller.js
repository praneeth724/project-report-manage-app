import * as teamService from '../services/team.service.js';

export async function reports(req, res, next) {
  try {
    res.json(await teamService.listTeamReports(req.data.query));
  } catch (err) {
    next(err);
  }
}

export async function status(req, res, next) {
  try {
    res.json(await teamService.teamStatusForWeek(req.data.query.week));
  } catch (err) {
    next(err);
  }
}

export async function overview(req, res, next) {
  try {
    res.json(await teamService.dashboardOverview(req.data.query.week));
  } catch (err) {
    next(err);
  }
}

export async function trend(req, res, next) {
  try {
    res.json(await teamService.tasksTrend(req.data.query.weeks));
  } catch (err) {
    next(err);
  }
}
