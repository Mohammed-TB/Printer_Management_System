import express from "express";
import cors from "cors";
import helmet from "helmet";



// إنشاء تطبيق Express الرئيسي.
const app = express();

// تفعيل الحماية الأساسية لترويسات HTTP.
app.use(helmet());

// السماح باستقبال طلبات من تطبيقات الواجهة.
app.use(cors());

// السماح بقراءة JSON المرسل في Request Body.
app.use(express.json());

// مسار اختبار للتأكد من أن الخادم يعمل.
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend API is running",
  });
});

// تصدير التطبيق حتى نستخدمه في server.ts.
export default app;