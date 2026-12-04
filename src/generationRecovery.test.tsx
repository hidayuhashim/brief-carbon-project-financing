// @vitest-environment jsdom
import React from "react";
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import App from "./App";
import * as domain from "./domain";
import * as rules from "./config/rules";
const click=(name:RegExp|string)=>fireEvent.click(screen.getByRole("button",{name}));
const reviewExample=()=>{click("Explore fictional example");for(let i=0;i<5;i++)click(/Continue/);};
const generateExample=()=>{reviewExample();click(/Generate diagnostic summary/);};
beforeEach(()=>{
 vi.spyOn(window,"scrollTo").mockImplementation(()=>{});
 vi.spyOn(window,"confirm").mockReturnValue(true);
 vi.spyOn(window,"print").mockImplementation(()=>{});
});
afterEach(()=>{cleanup();vi.restoreAllMocks();});

describe("generation recovery and session protection",()=>{
 it.each(["validation","late evaluation","reconciliation"])("recovers an initial %s failure without exposing case details or publishing partial output",phase=>{
  render(<App/>);reviewExample();
  const error=vi.spyOn(console,"error").mockImplementation(()=>{});
  const warn=vi.spyOn(console,"warn").mockImplementation(()=>{});
  const log=vi.spyOn(console,"log").mockImplementation(()=>{});
  if(phase==="validation")vi.spyOn(domain,"validate").mockImplementationOnce(()=>{throw new Error("CASE_PAYLOAD_SECRET");});
  if(phase==="late evaluation"){
   const original=rules.findingExplanation;
   vi.spyOn(rules,"findingExplanation").mockImplementation((q,response)=>{
    if(q.id==="FS-03")throw new Error("CASE_PAYLOAD_SECRET");
    return original(q,response);
   });
  }
  if(phase==="reconciliation")vi.spyOn(domain,"reconcile").mockImplementationOnce(()=>{throw new Error("CASE_PAYLOAD_SECRET");});
  click(/Generate diagnostic summary/);
  expect(screen.getByRole("alert").textContent).toContain("We couldn’t generate a new summary");
  expect(screen.getByRole("alert").textContent).toContain("No summary has been generated");
  expect(screen.queryByText(/CASE_PAYLOAD_SECRET/)).toBeNull();
  expect(screen.queryByRole("heading",{name:"Diagnostic summary"})).toBeNull();
  expect(screen.getByRole("heading",{name:"Review your answers"})).toBeTruthy();
  expect(screen.getByRole("heading",{name:"DEMO-001"})).toBeTruthy();
  expect(document.querySelector('main')?.getAttribute('data-diagnostic-status')).toBe('incomplete');
  expect(document.querySelector('time')).toBeNull();
  expect(screen.queryByRole("button",{name:"View previous summary"})).toBeNull();
  expect(error).not.toHaveBeenCalled();expect(warn).not.toHaveBeenCalled();expect(log).not.toHaveBeenCalled();
  if(phase==="late evaluation")vi.mocked(rules.findingExplanation).mockRestore();
  click("Retry generation");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("heading",{name:"Diagnostic summary"})).toBeTruthy();
  expect(screen.getAllByRole('heading',{level:4}).length).toBeGreaterThanOrEqual(14);
 });
 it("retains a current previous result and action edits after failed unchanged-input regeneration",()=>{
  render(<App/>);generateExample();
  const date=document.querySelector('time')?.getAttribute('datetime');
  fireEvent.change(screen.getAllByLabelText('Proposed next action — for review')[0],{target:{value:'Retained proposed action'}});
  fireEvent.change(screen.getAllByLabelText('Proposed responsible party')[0],{target:{value:'Retained proposed party'}});
  click(/Edit answers/);vi.spyOn(domain,'createDiagnosticResult').mockImplementationOnce(()=>{throw new Error('Injected failure');});
  click(/Generate diagnostic summary/);
  expect(screen.getByRole('alert').textContent).toContain('previous summary still matches');
  click('View previous summary');
  expect(document.querySelector('time')?.getAttribute('datetime')).toBe(date);
  expect(document.querySelector('main')?.getAttribute('data-diagnostic-status')).toBe('current');
  expect((screen.getAllByLabelText('Proposed next action — for review')[0] as HTMLTextAreaElement).value).toBe('Retained proposed action');
  expect((screen.getAllByLabelText('Proposed responsible party')[0] as HTMLInputElement).value).toBe('Retained proposed party');
  expect((screen.getByRole('button',{name:'Print / Save PDF'}) as HTMLButtonElement).disabled).toBe(false);
  click('Print / Save PDF');expect(window.print).toHaveBeenCalledOnce();
  click('Retry generation');expect(screen.queryByRole('alert')).toBeNull();
 });
 it("retains a stale previous result, invalid follow-up text and changed draft through failure and cancelled clearing/replacement",()=>{
  render(<App/>);generateExample();
  const date=document.querySelector('time')?.getAttribute('datetime');
  fireEvent.change(screen.getAllByLabelText('Proposed next action — for review')[0],{target:{value:'x'.repeat(2001)}});
  click(/Edit answers/);click('Edit project profile');
  fireEvent.change(screen.getByLabelText('Case reference (required)'),{target:{value:'CHANGED-DRAFT'}});
  for(let i=0;i<5;i++)click(/Continue/);
  vi.spyOn(domain,'reconcile').mockImplementationOnce(()=>{throw new Error('Late failure after result preparation');});
  click(/Generate diagnostic summary/);
  expect(screen.getByRole('alert').textContent).toContain('previous summary is out of date');
  vi.mocked(window.confirm).mockReturnValue(false);click('Clear assessment');click('Load fictional example');
  expect(window.confirm).toHaveBeenCalledTimes(2);
  expect(screen.getByRole('heading',{name:'CHANGED-DRAFT'})).toBeTruthy();
  click('View previous summary');
  expect(screen.getByRole('heading',{name:'DEMO-001'})).toBeTruthy();
  expect(document.querySelector('time')?.getAttribute('datetime')).toBe(date);
  expect(screen.getByText(/Previous summary — out of date/)).toBeTruthy();
  expect(document.querySelector('main')?.getAttribute('data-diagnostic-status')).toBe('stale');
  expect((screen.getAllByLabelText('Proposed next action — for review')[0] as HTMLTextAreaElement).value).toHaveLength(2001);
  expect((screen.getByRole('button',{name:'Print / Save PDF'}) as HTMLButtonElement).disabled).toBe(true);
  click('Print / Save PDF');expect(window.print).not.toHaveBeenCalled();
  click('Retry generation');
  expect(screen.getByRole('heading',{name:'CHANGED-DRAFT'})).toBeTruthy();
  expect(document.querySelector('main')?.getAttribute('data-diagnostic-status')).toBe('current');
  expect((screen.getAllByLabelText('Proposed next action — for review')[0] as HTMLTextAreaElement).value).toHaveLength(2001);
  fireEvent.change(screen.getAllByLabelText('Proposed next action — for review')[0],{target:{value:'Corrected retained action'}});
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getAllByRole('button',{name:'Reviewed against current evidence'})).toHaveLength(3);
 });
 it("offers editing after failure and treats an edit then revert as unchanged before a failed retry",()=>{
  render(<App/>);generateExample();
  click(/Edit answers/);click('Edit project profile');
  const ref=screen.getByLabelText('Case reference (required)');
  fireEvent.change(ref,{target:{value:'TEMPORARY'}});fireEvent.change(ref,{target:{value:'DEMO-001'}});
  for(let i=0;i<5;i++)click(/Continue/);
  vi.spyOn(domain,'createDiagnosticResult').mockImplementationOnce(()=>{throw new Error('Injected failure');});
  click(/Generate diagnostic summary/);
  expect(screen.getByRole('alert').textContent).toContain('previous summary still matches');
  click('Edit assessment');
  expect(screen.getByRole('heading',{name:'Project profile'})).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
  expect((screen.getByLabelText('Case reference (required)') as HTMLInputElement).value).toBe('DEMO-001');
 });
 it("resumes work after Back and cancelled replacement, preserving the previous result and proposals",()=>{
  render(<App/>);generateExample();
  fireEvent.change(screen.getAllByLabelText('Proposed next action — for review')[0],{target:{value:'Preserve across start screen'}});
  click(/Edit answers/);click('Edit project profile');click(/Back/);
  expect(screen.getByRole('button',{name:'Resume assessment'})).toBeTruthy();
  vi.mocked(window.confirm).mockReturnValue(false);click(/Start an assessment/);click('Explore fictional example');
  expect(window.confirm).toHaveBeenCalledTimes(2);
  click('Resume assessment');expect((screen.getByLabelText('Case reference (required)') as HTMLInputElement).value).toBe('DEMO-001');
  for(let i=0;i<5;i++)click(/Continue/);click(/Generate diagnostic summary/);
  expect((screen.getAllByLabelText('Proposed next action — for review')[0] as HTMLTextAreaElement).value).toBe('Preserve across start screen');
  click('Clear assessment');
  expect((screen.getAllByLabelText('Proposed next action — for review')[0] as HTMLTextAreaElement).value).toBe('Preserve across start screen');
  vi.mocked(window.confirm).mockReturnValue(true);click('Clear assessment');
  expect(screen.queryByRole('button',{name:'Resume assessment'})).toBeNull();
  reviewExample();expect(screen.queryByText('Preserve across start screen')).toBeNull();
 });
 it("starts a new in-memory session on remount without using browser storage",()=>{
  const get=vi.spyOn(Storage.prototype,'getItem');const set=vi.spyOn(Storage.prototype,'setItem');
  const first=render(<App/>);generateExample();
  fireEvent.change(screen.getAllByLabelText('Proposed next action — for review')[0],{target:{value:'Not persisted'}});
  first.unmount();render(<App/>);
  expect(screen.queryByRole('button',{name:'Resume assessment'})).toBeNull();
  expect(document.querySelector('time')).toBeNull();click(/Start an assessment/);
  expect((screen.getByLabelText('Case reference (required)') as HTMLInputElement).value).toBe('');
  expect(get).not.toHaveBeenCalled();expect(set).not.toHaveBeenCalled();
 });
});
