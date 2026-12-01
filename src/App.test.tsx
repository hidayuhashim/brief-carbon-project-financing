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
