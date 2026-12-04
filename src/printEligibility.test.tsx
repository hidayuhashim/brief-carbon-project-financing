// @vitest-environment jsdom
import React from "react";
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import App from "./App";
import * as domain from "./domain";

const click=(name:RegExp|string)=>fireEvent.click(screen.getByRole("button",{name}));
const review=()=>{click("Explore fictional example");for(let i=0;i<5;i++)click(/Continue/);};
const generate=()=>{review();click(/Generate diagnostic summary/);};
function noticeOnly(text="No current diagnostic summary"){
 expect(document.querySelector('.print-notice')?.textContent).toBe(text);
 expect(document.querySelector('.assessment-content')?.classList.contains('no-print')).toBe(true);
 expect(document.querySelector('header')?.classList.contains('no-print')).toBe(true);
}
beforeEach(()=>{
 vi.spyOn(window,'scrollTo').mockImplementation(()=>{});
 vi.spyOn(window,'print').mockImplementation(()=>{});
});
afterEach(()=>{cleanup();vi.restoreAllMocks();});

describe('print eligibility',()=>{
 it('prints only a notice from start, incomplete forms and an ungenerated review',()=>{
  render(<App/>);noticeOnly();
  expect(screen.queryByRole('button',{name:'Print / Save PDF'})).toBeNull();
  review();noticeOnly();
  expect(screen.queryByRole('button',{name:'Print / Save PDF'})).toBeNull();
  click('Edit project profile');
  fireEvent.change(screen.getByLabelText('Case reference (required)'),{target:{value:'PRIVATE-DRAFT'}});
  noticeOnly();
 });
 it('prints only a notice after initial generation failure',()=>{
  render(<App/>);review();
  vi.spyOn(domain,'createDiagnosticResult').mockImplementationOnce(()=>{throw new Error('Synthetic failure');});
  click(/Generate diagnostic summary/);noticeOnly();
  expect(screen.queryByRole('button',{name:'Print / Save PDF'})).toBeNull();
 });
 it('permits a current result and hides it while editing even if inputs are unchanged',()=>{
  render(<App/>);generate();
  expect(document.querySelector('.print-notice')).toBeNull();
  expect(document.querySelector('.assessment-content')?.classList.contains('no-print')).toBe(false);
  click('Print / Save PDF');expect(window.print).toHaveBeenCalledOnce();
  click(/Edit answers/);noticeOnly();
 });
 it('permits an unchanged prior result after generation failure when viewed again',()=>{
  render(<App/>);generate();
  const date=document.querySelector('time')?.dateTime;
  click(/Edit answers/);
  vi.spyOn(domain,'createDiagnosticResult').mockImplementationOnce(()=>{throw new Error('Synthetic failure');});
  click(/Generate diagnostic summary/);noticeOnly();
  click('View previous summary');
  expect(document.querySelector('.print-notice')).toBeNull();
  expect(document.querySelector('time')?.dateTime).toBe(date);
  click('Print / Save PDF');expect(window.print).toHaveBeenCalledOnce();
 });
 it('blocks a stale prior result even after generation fails',()=>{
  render(<App/>);generate();click(/Edit answers/);click('Edit project profile');
  fireEvent.change(screen.getByLabelText('Case reference (required)'),{target:{value:'CHANGED'}});
  for(let i=0;i<5;i++)click(/Continue/);
  vi.spyOn(domain,'createDiagnosticResult').mockImplementationOnce(()=>{throw new Error('Synthetic failure');});
  click(/Generate diagnostic summary/);click('View previous summary');noticeOnly();
  expect((screen.getByRole('button',{name:'Print / Save PDF'}) as HTMLButtonElement).disabled).toBe(true);
  click('Print / Save PDF');expect(window.print).not.toHaveBeenCalled();
 });
 it('prints a correction only for invalid proposals, with editing state taking precedence',()=>{
  render(<App/>);generate();
  fireEvent.change(screen.getAllByLabelText('Proposed next action — for review')[0],{target:{value:'X'.repeat(2001)}});
  noticeOnly('No current printable diagnostic summary. Correct the proposed action or responsible party fields before printing.');
  click('Print / Save PDF');expect(window.print).not.toHaveBeenCalled();
  click(/Edit answers/);noticeOnly();
 });
});
