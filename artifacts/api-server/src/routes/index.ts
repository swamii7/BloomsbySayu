import { Router, type IRouter } from "express";
import healthRouter from "./health";
import cashfreeRouter from "./cashfree";

const router: IRouter = Router();

router.use(healthRouter);
router.use(cashfreeRouter);

export default router;
