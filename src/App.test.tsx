// @vitest-environment jsdom
import React from 'react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {cleanup, fireEvent, render, screen, within} from '@testing-library/react';
import App from './App';
import * as domain from './domain';

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  vi.spyOn(window, 'print').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const click = (name: RegExp | string) => fireEvent.click(screen.getByRole('button', {name}));
const generateExample = () => {
  click('Explore fictional example');
  for(let i=0;i<5;i++) click(/Continue/);
  click(/Generate diagnostic summary/);
};

describe('assessment screens', () => {
  it('completes all sections and displays three distinct finding categories', () => {
    render(<App/>); generateExample();
    expect(screen.getByRole('heading', {name:'Diagnostic summary'})).toBeTruthy();
    expect(screen.getByText('Incomplete element')).toBeTruthy();
    expect(screen.getByText('Potential gap — requires validation')).toBeTruthy();
    expect(screen.getByRole('heading', {name:'Missing information'})).toBeTruthy();
    expect(screen.getByText('Fictional example')).toBeTruthy();
  });
  it('blocks empty profile fields and supports Other', () => {
    render(<App/>); click(/Start an assessment/); click(/Continue/);
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByRole('heading', {name:'Project profile'})).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Project type (required)'), {target:{value:'Other'}});
    expect(screen.getByLabelText('Describe project type (required)')).toBeTruthy();
  });
  it('requires a Not applicable explanation and retains it across navigation', () => {
    render(<App/>); click('Explore fictional example'); click(/Continue/);
    const radios=screen.getAllByRole('radio', {name:'Not applicable'});
    fireEvent.click(radios[0]); click(/Continue/);
    expect(screen.getByRole('alert')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Why does this question not apply? (required)'), {target:{value:'Fictional reason'}});
    click(/Continue/); click(/Back/);
    expect((screen.getByLabelText('Why does this question not apply? (required)') as HTMLTextAreaElement).value).toBe('Fictional reason');
  });
  it('updates results after editing and preserves follow-up actions for unchanged findings', () => {
    render(<App/>); generateExample();
    fireEvent.change(screen.getAllByLabelText('Proposed next action — for review')[0], {target:{value:'Confirm costs at interview'}});
    click(/Edit answers/); click('Edit project profile');
    fireEvent.change(screen.getByLabelText('Case reference (required)'), {target:{value:'UPDATED-CASE'}});
    for(let i=0;i<5;i++) click(/Continue/);
    expect(screen.queryByRole('button',{name:'Print / Save PDF'})).toBeNull();
    click(/Generate diagnostic summary/);
    expect(screen.getByRole('heading',{name:'UPDATED-CASE'})).toBeTruthy();
    expect((screen.getAllByLabelText('Proposed next action — for review')[0] as HTMLTextAreaElement).value).toBe('Confirm costs at interview');
    click('Print / Save PDF'); expect(window.print).toHaveBeenCalledOnce();
  });
  it('cancels clearing without discarding data', () => {
    render(<App/>); click('Explore fictional example');
    vi.mocked(window.confirm).mockReturnValue(false); click('Clear assessment');
    expect((screen.getByLabelText('Case reference (required)') as HTMLInputElement).value).toBe('DEMO-001');
    vi.mocked(window.confirm).mockReturnValue(true); click('Clear assessment');
    expect(screen.getByRole('button',{name:/Start an assessment/})).toBeTruthy();
  });
});

describe('approved questionnaire in the existing flow', () => {
  it('renders 5/3/2/4 questions, exact guidance and evidence prompts, then all 14 answers', async () => {
    const {questions, assessorInstructions}=await import('./config/questionnaire');
    render(<App/>); click('Explore fictional example');click(/Continue/);
    for(let section=0;section<4;section++) {
      const configured=questions.filter(q=>q.section===section);
      expect(screen.getAllByRole('group').filter(element=>element.tagName==='FIELDSET')).toHaveLength([5,3,2,4][section]);
      for(const q of configured) {
        expect(screen.getByRole('group',{name:new RegExp(q.prompt.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))})).toBeTruthy();
        expect(screen.getByText(q.interpretation)).toBeTruthy();
        expect(screen.getByText(q.evidencePrompt)).toBeTruthy();
      }
      fireEvent.click(screen.getByText('How to answer these questions'));
      for(const instruction of assessorInstructions) expect(screen.getByText(instruction)).toBeTruthy();
      click(/Continue/);
    }
    for(const q of questions) expect(screen.getByRole('heading',{name:q.prompt})).toBeTruthy();
    click(/Generate diagnostic summary/);
    for(const q of questions) expect(screen.getAllByRole('heading',{name:q.prompt}).length).toBeGreaterThan(0);
    expect(screen.getByText(/Questionnaire pilot-draft-2 · Rules pilot-draft-2/)).toBeTruthy();
    expect(screen.getAllByText('Question: PR-01 · Rule: pilot-draft-2/PR-01/partly')).toHaveLength(2);
  });
});

describe('validation feedback and input retention', () => {
  it('retains an over-limit profile entry, associates its error and permits correction', () => {
    render(<App/>);click('Explore fictional example');
    const input=screen.getByLabelText('Case reference (required)') as HTMLInputElement;
    const long='R'.repeat(101);fireEvent.change(input,{target:{value:long}});click(/Continue/);
    expect(input.value).toBe(long);expect(input.hasAttribute('maxlength')).toBe(false);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const error=document.getElementById('profile-reference-error');
    expect(error?.textContent).toContain('100 characters or fewer');
    expect(input.getAttribute('aria-describedby')).toContain(error?.id);
    fireEvent.change(input,{target:{value:'CORRECTED'}});click(/Continue/);
    expect(screen.getByRole('heading',{name:'Project readiness'})).toBeTruthy();
  });
  it('retains over-limit optional obstacle text and labels its inline error', () => {
    render(<App/>);click('Explore fictional example');
    const input=screen.getByLabelText('Reported financing obstacle (optional)') as HTMLTextAreaElement;
    fireEvent.change(input,{target:{value:'x'.repeat(2001)}});click(/Continue/);
    expect(input.value).toHaveLength(2001);expect(input.hasAttribute('maxlength')).toBe(false);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById('obstacle-error')?.textContent).toContain('2,000');
  });
  it('retains evidence and applicability text, displays separate errors and allows navigation after correction', () => {
    render(<App/>);click('Explore fictional example');click(/Continue/);
    fireEvent.click(screen.getAllByRole('radio',{name:'Not applicable'})[0]);
    const note=screen.getAllByLabelText('Evidence note (optional)')[0] as HTMLTextAreaElement;
    const reason=screen.getByLabelText('Why does this question not apply? (required)') as HTMLTextAreaElement;
    fireEvent.change(note,{target:{value:'e'.repeat(4001)}});fireEvent.change(reason,{target:{value:'r'.repeat(1001)}});click(/Continue/);
    expect(note.value).toHaveLength(4001);expect(reason.value).toHaveLength(1001);
    expect(note.hasAttribute('maxlength')).toBe(false);expect(reason.hasAttribute('maxlength')).toBe(false);
    expect(note.getAttribute('aria-invalid')).toBe('true');expect(reason.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById('PR-01-note-error')?.textContent).toContain('4,000');
    expect(document.getElementById('PR-01-reason-error')?.textContent).toContain('1,000');
    fireEvent.change(note,{target:{value:'Corrected fictional evidence'}});fireEvent.change(reason,{target:{value:'A valid fictional explanation'}});click(/Continue/);click(/Back/);
    expect((screen.getAllByLabelText('Evidence note (optional)')[0] as HTMLTextAreaElement).value).toBe('Corrected fictional evidence');
    expect((screen.getByLabelText('Why does this question not apply? (required)') as HTMLTextAreaElement).value).toBe('A valid fictional explanation');
  });
});


describe('generated summary records', () => {
  it.each(['Yes','Unknown','Not applicable'] as const)('renders complete %s records with appropriate interpretation', response => {
    render(<App/>);click('Explore fictional example');click(/Continue/);
    for(let section=0;section<4;section++) {
      for(const radio of screen.getAllByRole('radio',{name:response})) fireEvent.click(radio);
      if(response==='Not applicable') for(const reason of screen.getAllByLabelText('Why does this question not apply? (required)')) fireEvent.change(reason,{target:{value:'Fictional stage-specific reason'}});
      click(/Continue/);
    }
    click(/Generate diagnostic summary/);
    const section=screen.getByRole('heading',{name:'Complete answer record'}).closest('section')!;
    expect(within(section).getAllByRole('heading',{level:4})).toHaveLength(14);
    expect(within(section).getAllByText(new RegExp('Rule: pilot-draft-2/.*'+(response==='Not applicable'?'not-applicable':response.toLowerCase())))).toHaveLength(14);
    if(response==='Unknown') {
      expect(screen.getAllByText('Missing information',{exact:true})).toHaveLength(15);
      expect(screen.queryByText('Potential gap — requires validation',{exact:true})).toBeNull();
    } else {
      expect(screen.getByText(/This does not establish investment readiness/)).toBeTruthy();
      expect(screen.queryByLabelText('Proposed next action — for review')).toBeNull();
    }
    if(response==='Yes')expect(within(section).getAllByText(/Self-reported; not independently verified/)).toHaveLength(14);
    if(response==='Not applicable')expect(within(section).getAllByText('Applicability explanation: Fictional stage-specific reason')).toHaveLength(14);
  });
  it('renders stored date, versions, rule refs and question wording instead of current configuration',()=>{
    const captured=structuredClone(domain.createDiagnosticResult(domain.example(),'2026-12-04T06:00:00.000Z'));
    const stored={...captured,questionnaireVersion:'captured-questionnaire',rulesVersion:'captured-rules',sections:['Captured readiness',...captured.sections.slice(1)],answerRecords:captured.answerRecords.map((r,index)=>index===0?{...r,question:{...r.question,prompt:'Captured cost question'},ruleId:'captured-rules/PR-01/partly'}:r),findings:captured.findings.map((f,index)=>index===0?{...f,question:{...f.question,prompt:'Captured cost question'},ruleId:'captured-rules/PR-01/partly',suggestedAction:'Captured suggested action'}:f)};
    vi.spyOn(domain,'createDiagnosticResult').mockReturnValue(stored);
    render(<App/>);generateExample();
    expect(screen.getByText(/Questionnaire captured-questionnaire · Rules captured-rules/)).toBeTruthy();
    expect(document.querySelector('time')?.getAttribute('datetime')).toBe('2026-12-04T06:00:00.000Z');
    expect(screen.getAllByRole('heading',{name:'Captured cost question'})).toHaveLength(2);
    expect(screen.getByRole('heading',{name:'Captured readiness'})).toBeTruthy();
    expect(screen.getAllByText('Question: PR-01 · Rule: captured-rules/PR-01/partly')).toHaveLength(2);
    expect((screen.getAllByLabelText('Proposed next action — for review')[0] as HTMLTextAreaElement).value).toBe('Captured suggested action');
  });
});

describe('follow-up review and correction flow',()=>{
  const regenerateUnchanged=()=>{click(/Edit answers/);click(/Generate diagnostic summary/);};
  const changeProfileAndRegenerate=()=>{
    click(/Edit answers/);click('Edit project profile');
    fireEvent.change(screen.getByLabelText('Case reference (required)'),{target:{value:'EVIDENCE-UPDATE'}});
    for(let i=0;i<5;i++)click(/Continue/);click(/Generate diagnostic summary/);
  };
  it('retains edited actions, keeps review flags through text edits/regeneration and clears only the acknowledged action',()=>{
    render(<App/>);generateExample();
    fireEvent.change(screen.getAllByLabelText('Proposed next action — for review')[0],{target:{value:'Custom interview action'}});
    changeProfileAndRegenerate();
    expect((screen.getAllByLabelText('Proposed next action — for review')[0] as HTMLTextAreaElement).value).toBe('Custom interview action');
    expect(screen.getAllByRole('button',{name:'Reviewed against current evidence'})).toHaveLength(3);
    expect((screen.getByRole('button',{name:'Print / Save PDF'}) as HTMLButtonElement).disabled).toBe(false);
    const status=screen.getAllByRole('status')[0];expect(status.textContent).toContain('Review after evidence change');
    expect(status.closest('.no-print')).toBeNull();
    fireEvent.change(screen.getAllByLabelText('Proposed next action — for review')[0],{target:{value:'Further edited action'}});
    regenerateUnchanged();expect(screen.getAllByRole('button',{name:'Reviewed against current evidence'})).toHaveLength(3);
    fireEvent.click(screen.getAllByRole('button',{name:'Reviewed against current evidence'})[0]);
    expect(screen.getAllByRole('button',{name:'Reviewed against current evidence'})).toHaveLength(2);
    regenerateUnchanged();expect(screen.getAllByRole('button',{name:'Reviewed against current evidence'})).toHaveLength(2);
    click('Print / Save PDF');expect(window.print).toHaveBeenCalledOnce();
  });
  it('preserves over-limit text, blocks every acknowledgement and printing, then restores them after correction',()=>{
    render(<App/>);generateExample();changeProfileAndRegenerate();
    const action=screen.getAllByLabelText('Proposed next action — for review')[0] as HTMLTextAreaElement;
    const party=screen.getAllByLabelText('Proposed responsible party')[1] as HTMLInputElement;
    fireEvent.change(action,{target:{value:'a'.repeat(2001)}});fireEvent.change(party,{target:{value:'p'.repeat(201)}});
    expect(action.value).toHaveLength(2001);expect(party.value).toHaveLength(201);
    expect(action.hasAttribute('maxlength')).toBe(false);expect(party.hasAttribute('maxlength')).toBe(false);
    expect(action.getAttribute('aria-invalid')).toBe('true');expect(party.getAttribute('aria-invalid')).toBe('true');
    expect(action.getAttribute('aria-describedby')).toContain('PR-01:incomplete-element-action-error');
    expect(document.getElementById('PR-01:incomplete-element-action-error')?.textContent).toContain('2,000');
    for(const button of screen.getAllByRole('button',{name:'Reviewed against current evidence'}))expect((button as HTMLButtonElement).disabled).toBe(true);
    click('Print / Save PDF');expect(window.print).not.toHaveBeenCalled();
    expect(document.querySelector('main')?.getAttribute('data-follow-up-validity')).toBe('invalid');
    expect(document.querySelector('.invalid-follow-up-print-notice')?.textContent).toContain('Correct the proposed action');
    fireEvent.change(action,{target:{value:'Corrected action'}});
    expect((screen.getByRole('button',{name:'Print / Save PDF'}) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(party,{target:{value:'Corrected proposed party'}});
    expect(screen.queryByRole('alert')).toBeNull();
    expect(document.querySelector('main')?.getAttribute('data-follow-up-validity')).toBe('valid');
    expect(document.querySelector('.invalid-follow-up-print-notice')).toBeNull();
    click('Print / Save PDF');expect(window.print).toHaveBeenCalledOnce();
    fireEvent.click(screen.getAllByRole('button',{name:'Reviewed against current evidence'})[0]);
    expect(screen.getAllByRole('button',{name:'Reviewed against current evidence'})).toHaveLength(2);
  });
  it('drops an edited action when its finding resolves or changes category',()=>{
    render(<App/>);generateExample();
    fireEvent.change(screen.getAllByLabelText('Proposed next action — for review')[0],{target:{value:'Obsolete custom action'}});
    click(/Edit answers/);fireEvent.click(screen.getAllByRole('button',{name:'Edit answer'})[0]);
    fireEvent.click(screen.getAllByRole('radio',{name:'No'})[0]);
    for(let i=0;i<4;i++)click(/Continue/);click(/Generate diagnostic summary/);
    expect((screen.getAllByLabelText('Proposed next action — for review')[0] as HTMLTextAreaElement).value).toMatch(/^First validate/);
    expect(screen.queryByDisplayValue('Obsolete custom action')).toBeNull();
    expect(screen.getAllByRole('status')[0].textContent).toContain('No outstanding evidence-change review');
    click(/Edit answers/);fireEvent.click(screen.getAllByRole('button',{name:'Edit answer'})[0]);
    fireEvent.click(screen.getAllByRole('radio',{name:'Yes'})[0]);
    for(let i=0;i<4;i++)click(/Continue/);click(/Generate diagnostic summary/);
    expect(screen.getAllByLabelText('Proposed next action — for review')).toHaveLength(2);
    expect(screen.queryByText('Question: PR-01 · Rule: pilot-draft-2/PR-01/no')).toBeNull();
  });
});
