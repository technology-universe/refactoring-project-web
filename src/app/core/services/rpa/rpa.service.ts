import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Script, ScriptResponse, Schedule, ScheduleResponse, Log, LogResponse } from '@core/models/rpa.model';
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root'
})
export class RpaService {
  private readonly API_URL = environment.RPA_API_URL;

  constructor(private http: HttpClient) {}

  getScripts(pageIndex: number, pageSize: number = 10): Observable<ScriptResponse> {
    return this.http.get<ScriptResponse>(`${this.API_URL}RpaScripts/listPaging?pageIndex=${pageIndex}&pageSize=${pageSize}`);
  }

  createScript(script: Partial<Script>): Observable<any> {
    return this.http.post(`${this.API_URL}RpaScripts`, { ...script, ScriptType: '0' });
  }

  updateScript(id: string, script: Partial<Script>): Observable<any> {
    return this.http.put(`${this.API_URL}RpaScripts/${id}`, { ...script, ScriptType: '0' });
  }

  deleteScript(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}RpaScripts/${id}`);
  }

  runScript(id: string, code: string): Observable<any> {
    return this.http.post(`${this.API_URL}RpaScripts/Run`, { ScriptId: id, Code: code, Status: 1 });
  }

  getSchedules(scriptId: string): Observable<ScheduleResponse> {
    return this.http.get<ScheduleResponse>(`${this.API_URL}RpaSchedule/listPaging?scriptId=${scriptId}`);
  }

  createSchedule(schedule: Partial<Schedule>): Observable<any> {
    return this.http.post(`${this.API_URL}RpaSchedule`, schedule);
  }

  updateSchedule(id: string, schedule: Partial<Schedule>): Observable<any> {
    return this.http.put(`${this.API_URL}RpaSchedule/${id}`, schedule);
  }

  deleteSchedule(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}RpaSchedule/${id}`);
  }

  getLogs(scriptId: string): Observable<LogResponse> {
    return this.http.get<LogResponse>(`${this.API_URL}RpaScriptLogs/listPaging?scriptId=${scriptId}`);
  }

  updateLog(id: string, log: Partial<Log>): Observable<any> {
    return this.http.put(`${this.API_URL}RpaScriptLogs/${id}`, log);
  }

  deleteLog(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}RpaScriptLogs/${id}`);
  }
}