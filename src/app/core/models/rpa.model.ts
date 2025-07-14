export interface Script {
  id: string;
  code: string;
  name: string;
  description: string;
  urlScript: string;
  status: string;
}

export interface ScriptResponse {
  data: {
    content: Script[];
    totalPages: number;
  };
}

export interface Schedule {
  id: string;
  scriptId: string;
  name: string;
  cronExpression: string;
  isActive: boolean;
}

export interface ScheduleResponse {
  data: {
    content: Schedule[];
  };
}

export interface Log {
  id: string;
  scriptId: string;
  message: string;
  durationSeconds: number;
  runTime: string;
}

export interface LogResponse {
  data: {
    content: Log[];
  };
}
