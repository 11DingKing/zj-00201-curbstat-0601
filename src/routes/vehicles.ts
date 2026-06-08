import { Router, Request, Response } from 'express';
import { vehicleRepository } from '../repositories/vehicleRepository';
import { statisticsService } from '../services/statisticsService';
import { PowerType, Segment } from '../types';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const filters = statisticsService.parseFilterQuery(req.query);
  const records = vehicleRepository.findAll(filters);
  res.json(records);
});

router.get('/year/:year', (req: Request, res: Response) => {
  const year = parseInt(req.params.year, 10);
  if (isNaN(year)) {
    return res.status(400).json({ error: '无效的年份参数' });
  }
  const filters = statisticsService.parseFilterQuery(req.query);
  const records = vehicleRepository.findByYear(year, filters);
  res.json(records);
});

router.get('/power-type/:type', (req: Request, res: Response) => {
  const type = req.params.type as PowerType;
  if (!['纯电', '插混', '增程'].includes(type)) {
    return res.status(400).json({ error: '无效的动力形式，必须是：纯电、插混、增程' });
  }
  const filters = statisticsService.parseFilterQuery(req.query);
  const records = vehicleRepository.findByPowerType(type, filters);
  res.json(records);
});

router.get('/brand/:brand', (req: Request, res: Response) => {
  const brand = req.params.brand;
  const filters = statisticsService.parseFilterQuery(req.query);
  const records = vehicleRepository.findByBrand(brand, filters);
  res.json(records);
});

router.get('/segment/:segment', (req: Request, res: Response) => {
  const segment = req.params.segment as Segment;
  if (!vehicleRepository.isValidSegment(segment)) {
    return res.status(400).json({ error: '无效的细分级别' });
  }
  const filters = statisticsService.parseFilterQuery(req.query);
  const records = vehicleRepository.findBySegment(segment, filters);
  res.json(records);
});

router.get('/brands', (_req: Request, res: Response) => {
  const brands = vehicleRepository.getAllBrands();
  res.json(brands);
});

router.get('/segments', (_req: Request, res: Response) => {
  const segments = vehicleRepository.getAllSegments();
  res.json(segments);
});

router.get('/stats/yearly', (req: Request, res: Response) => {
  const filters = statisticsService.parseFilterQuery(req.query);
  const stats = statisticsService.getYearlyStats(filters);
  res.json(stats);
});

router.get('/stats/trend', (req: Request, res: Response) => {
  const filters = statisticsService.parseFilterQuery(req.query);
  const trend = statisticsService.getTrendData(filters);
  res.json(trend);
});

router.get('/stats/compare', (req: Request, res: Response) => {
  const baseYear = parseInt(req.query.baseYear as string, 10);
  const targetYear = req.query.targetYear ? parseInt(req.query.targetYear as string, 10) : undefined;

  if (isNaN(baseYear)) {
    return res.status(400).json({ error: '必须指定基准年 baseYear 参数' });
  }

  const filters = statisticsService.parseFilterQuery(req.query);
  const comparison = statisticsService.compareWithBaseYear(baseYear, targetYear, filters);
  if (!comparison) {
    return res.status(404).json({ error: '未找到指定年份的数据' });
  }
  res.json(comparison);
});

router.get('/stats/weight-class', (req: Request, res: Response) => {
  const filters = statisticsService.parseFilterQuery(req.query);
  const stats = statisticsService.getWeightClassStats(filters);
  res.json(stats);
});

router.get('/stats/power-type', (req: Request, res: Response) => {
  const filters = statisticsService.parseFilterQuery(req.query);
  const stats = statisticsService.getPowerTypeStats(filters);
  res.json(stats);
});

router.get('/stats/abnormal', (req: Request, res: Response) => {
  const filters = statisticsService.parseFilterQuery(req.query);
  const abnormal = statisticsService.getAbnormalVehicles(filters);
  res.json(abnormal);
});

router.get('/stats/summary', (req: Request, res: Response) => {
  const filters = statisticsService.parseFilterQuery(req.query);
  const summary = statisticsService.getOverallSummary(filters);
  res.json(summary);
});

router.get('/stats/distribution', (req: Request, res: Response) => {
  const filters = statisticsService.parseFilterQuery(req.query);
  const distribution = vehicleRepository.getWeightDistribution(filters);
  res.json(distribution);
});

router.get('/stats/brand/trends', (_req: Request, res: Response) => {
  const trends = statisticsService.getAllBrandWeightTrends();
  res.json(trends);
});

router.get('/stats/brand/trend/:brand', (req: Request, res: Response) => {
  const brand = req.params.brand;
  const trend = statisticsService.getBrandWeightTrend(brand);
  if (!trend) {
    return res.status(404).json({ error: '未找到该品牌的趋势数据（需要至少2年数据）' });
  }
  res.json(trend);
});

router.get('/stats/brand/ranking', (req: Request, res: Response) => {
  const sortBy = (req.query.sortBy as string) === 'kg' ? 'kg' : 'percent';
  const ranking = statisticsService.getBrandWeightRanking(sortBy);
  res.json(ranking);
});

router.get('/stats/segment/trends', (_req: Request, res: Response) => {
  const trends = statisticsService.getAllSegmentWeightTrends();
  res.json(trends);
});

router.get('/stats/segment/trend/:segment', (req: Request, res: Response) => {
  const segment = req.params.segment as Segment;
  if (!vehicleRepository.isValidSegment(segment)) {
    return res.status(400).json({ error: '无效的细分级别' });
  }
  const trend = statisticsService.getSegmentWeightTrend(segment);
  if (!trend) {
    return res.status(404).json({ error: '未找到该级别的趋势数据（需要至少2年数据）' });
  }
  res.json(trend);
});

router.get('/stats/segment/ranking', (req: Request, res: Response) => {
  const sortBy = (req.query.sortBy as string) === 'percent' ? 'percent' : 'kg';
  const ranking = statisticsService.getSegmentWeightRanking(sortBy);
  res.json(ranking);
});

router.post('/', (req: Request, res: Response) => {
  const { modelName, brand, segment, launchYear, curbWeight, powerType } = req.body;

  if (!modelName || !brand || !segment || !launchYear || !curbWeight || !powerType) {
    return res.status(400).json({ error: '缺少必要字段：modelName, brand, segment, launchYear, curbWeight, powerType' });
  }

  if (!['纯电', '插混', '增程'].includes(powerType)) {
    return res.status(400).json({ error: '无效的动力形式，必须是：纯电、插混、增程' });
  }

  if (!vehicleRepository.isValidSegment(segment)) {
    return res.status(400).json({ error: '无效的细分级别' });
  }

  if (typeof curbWeight !== 'number' || curbWeight <= 0) {
    return res.status(400).json({ error: '整备质量必须是正数' });
  }

  const id = vehicleRepository.create({ modelName, brand, segment, launchYear, curbWeight, powerType });
  res.status(201).json({ id, message: '创建成功' });
});

router.post('/bulk', (req: Request, res: Response) => {
  const { records } = req.body;

  if (!Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ error: '必须提供 records 数组' });
  }

  for (const rec of records) {
    if (!rec.modelName || !rec.brand || !rec.segment || !rec.launchYear || !rec.curbWeight || !rec.powerType) {
      return res.status(400).json({ error: '每条记录必须包含：modelName, brand, segment, launchYear, curbWeight, powerType' });
    }
    if (!['纯电', '插混', '增程'].includes(rec.powerType)) {
      return res.status(400).json({ error: '无效的动力形式，必须是：纯电、插混、增程' });
    }
    if (!vehicleRepository.isValidSegment(rec.segment)) {
      return res.status(400).json({ error: `无效的细分级别: ${rec.segment}` });
    }
  }

  vehicleRepository.bulkCreate(records);
  res.status(201).json({ message: `批量插入 ${records.length} 条记录成功` });
});

export default router;
