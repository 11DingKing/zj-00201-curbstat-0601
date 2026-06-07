import { Router, Request, Response } from 'express';
import { vehicleRepository } from '../repositories/vehicleRepository';
import { statisticsService } from '../services/statisticsService';
import { PowerType } from '../types';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const records = vehicleRepository.findAll();
  res.json(records);
});

router.get('/year/:year', (req: Request, res: Response) => {
  const year = parseInt(req.params.year, 10);
  if (isNaN(year)) {
    return res.status(400).json({ error: '无效的年份参数' });
  }
  const records = vehicleRepository.findByYear(year);
  res.json(records);
});

router.get('/power-type/:type', (req: Request, res: Response) => {
  const type = req.params.type as PowerType;
  if (!['纯电', '插混', '增程'].includes(type)) {
    return res.status(400).json({ error: '无效的动力形式，必须是：纯电、插混、增程' });
  }
  const records = vehicleRepository.findByPowerType(type);
  res.json(records);
});

router.get('/stats/yearly', (_req: Request, res: Response) => {
  const stats = statisticsService.getYearlyStats();
  res.json(stats);
});

router.get('/stats/trend', (_req: Request, res: Response) => {
  const trend = statisticsService.getTrendData();
  res.json(trend);
});

router.get('/stats/compare', (req: Request, res: Response) => {
  const baseYear = parseInt(req.query.baseYear as string, 10);
  const targetYear = req.query.targetYear ? parseInt(req.query.targetYear as string, 10) : undefined;

  if (isNaN(baseYear)) {
    return res.status(400).json({ error: '必须指定基准年 baseYear 参数' });
  }

  const comparison = statisticsService.compareWithBaseYear(baseYear, targetYear);
  if (!comparison) {
    return res.status(404).json({ error: '未找到指定年份的数据' });
  }
  res.json(comparison);
});

router.get('/stats/weight-class', (_req: Request, res: Response) => {
  const stats = statisticsService.getWeightClassStats();
  res.json(stats);
});

router.get('/stats/power-type', (_req: Request, res: Response) => {
  const stats = statisticsService.getPowerTypeStats();
  res.json(stats);
});

router.get('/stats/abnormal', (_req: Request, res: Response) => {
  const abnormal = statisticsService.getAbnormalVehicles();
  res.json(abnormal);
});

router.get('/stats/summary', (_req: Request, res: Response) => {
  const summary = statisticsService.getOverallSummary();
  res.json(summary);
});

router.get('/stats/distribution', (_req: Request, res: Response) => {
  const distribution = vehicleRepository.getWeightDistribution();
  res.json(distribution);
});

router.post('/', (req: Request, res: Response) => {
  const { modelName, launchYear, curbWeight, powerType } = req.body;

  if (!modelName || !launchYear || !curbWeight || !powerType) {
    return res.status(400).json({ error: '缺少必要字段：modelName, launchYear, curbWeight, powerType' });
  }

  if (!['纯电', '插混', '增程'].includes(powerType)) {
    return res.status(400).json({ error: '无效的动力形式，必须是：纯电、插混、增程' });
  }

  if (typeof curbWeight !== 'number' || curbWeight <= 0) {
    return res.status(400).json({ error: '整备质量必须是正数' });
  }

  const id = vehicleRepository.create({ modelName, launchYear, curbWeight, powerType });
  res.status(201).json({ id, message: '创建成功' });
});

router.post('/bulk', (req: Request, res: Response) => {
  const { records } = req.body;

  if (!Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ error: '必须提供 records 数组' });
  }

  for (const rec of records) {
    if (!rec.modelName || !rec.launchYear || !rec.curbWeight || !rec.powerType) {
      return res.status(400).json({ error: '每条记录必须包含：modelName, launchYear, curbWeight, powerType' });
    }
    if (!['纯电', '插混', '增程'].includes(rec.powerType)) {
      return res.status(400).json({ error: '无效的动力形式，必须是：纯电、插混、增程' });
    }
  }

  vehicleRepository.bulkCreate(records);
  res.status(201).json({ message: `批量插入 ${records.length} 条记录成功` });
});

export default router;
