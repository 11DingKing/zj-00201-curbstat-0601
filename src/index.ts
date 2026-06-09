import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import vehicleRoutes from "./routes/vehicles";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(process.cwd(), "public")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "CurbStat API 运行正常" });
});

app.use("/api/vehicles", vehicleRoutes);

app.get("/", (_req, res) => {
  res.sendFile(path.join(process.cwd(), "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`
    ╔══════════════════════════════════════════════════════════╗
    ║                                                          ║
    ║   🚗  CurbStat - 新能源乘用车整备质量追踪系统           ║
    ║                                                          ║
    ║   API 服务已启动: http://localhost:${PORT}                     ║
    ║                                                          ║
    ║   查询参数 (所有 GET 接口支持): brand, segment, powerType ║
    ║                                                          ║
    ║   API 端点:                                              ║
    ║   GET  /api/health                              健康检查   ║
    ║   GET  /api/vehicles                            所有记录   ║
    ║   GET  /api/vehicles/with-fuel-comparison 含燃油对比的记录  ║
    ║   GET  /api/vehicles/brands                         品牌列表║
    ║   GET  /api/vehicles/segments                       级别列表║
    ║   GET  /api/vehicles/year/:year                 按年查询   ║
    ║   GET  /api/vehicles/brand/:brand                按品牌查询  ║
    ║   GET  /api/vehicles/segment/:segment            按级别查询  ║
    ║   GET  /api/vehicles/stats/yearly               年度统计   ║
    ║   GET  /api/vehicles/stats/trend                趋势数据   ║
    ║   GET  /api/vehicles/stats/compare?baseYear=X   基准对比   ║
    ║   GET  /api/vehicles/stats/weight-class         重量分级   ║
    ║   GET  /api/vehicles/stats/power-type           动力分组   ║
    ║   GET  /api/vehicles/stats/abnormal             异常车型   ║
    ║   GET  /api/vehicles/stats/summary              总览数据   ║
    ║   GET  /api/vehicles/stats/brand/trends     所有品牌增重趋势║
    ║   GET  /api/vehicles/stats/brand/trend/:brand  单品牌增重趋势║
    ║   GET  /api/vehicles/stats/brand/ranking   品牌增重排名     ║
    ║   GET  /api/vehicles/stats/segment/trends   所有级别增重趋势║
    ║   GET  /api/vehicles/stats/segment/trend/:seg  单级别增重趋势║
    ║   GET  /api/vehicles/stats/segment/ranking 级别增重排名     ║
    ║                                                          ║
    ║   ━━━━━━━━━━━━━━━━ 趋势研判新接口 ━━━━━━━━━━━━━━━━        ║
    ║                                                          ║
    ║   🔮 预测接口:                                           ║
    ║   GET  /api/vehicles/stats/prediction             整体预测  ║
    ║   GET  /api/vehicles/stats/prediction/brand/:brand 品牌预测 ║
    ║   GET  /api/vehicles/stats/prediction/segment/:seg 级别预测║
    ║        参数: forecastYears (1-10, 默认3年)               ║
    ║                                                          ║
    ║   ⚠️  预警接口:                                          ║
    ║   GET  /api/vehicles/stats/warnings               预警总览  ║
    ║        参数: annualGrowthThreshold, threeYearGrowthThreshold, overweightThreshold ║
    ║                                                          ║
    ║   ⛽ 燃油对比接口:                                       ║
    ║   GET  /api/vehicles/stats/fuel-comparison        级别对比汇总║
    ║   GET  /api/vehicles/stats/brand/ranking-with-fuel 含超重的品牌排名║
    ║        参数: sortBy (percent/kg/overweight)               ║
    ║                                                          ║
    ║   📊 燃油参照数据接口:                                   ║
    ║   GET  /api/vehicles/fuel-references              所有参照  ║
    ║   GET  /api/vehicles/fuel-references/:segment     单级别参照 ║
    ║                                                          ║
    ║   POST /api/vehicles                            添加记录   ║
    ║   POST /api/vehicles/bulk                       批量添加   ║
    ║                                                          ║
    ╚══════════════════════════════════════════════════════════╝
  `);
});

export default app;
