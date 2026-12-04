// @vitest-environment jsdom
import React from 'react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import App from './App';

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
    expect(screen.getByText('Question: PR-01 · Rule: pilot-draft-2/PR-01/partly')).toBeTruthy();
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
