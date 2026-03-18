import { describe, it, expect } from 'vitest';
import { interpolateTemplate } from '@/lib/ai/templates';

describe('interpolateTemplate', () => {
  it('should replace placeholders with values', () => {
    const template = 'Olá {{name}}, vi que você trabalha com {{sector}}.';
    const result = interpolateTemplate(template, {
      name: 'Maria',
      sector: 'Marketing',
    });
    expect(result).toBe('Olá Maria, vi que você trabalha com Marketing.');
  });

  it('should keep placeholder when variable is missing', () => {
    const template = 'Olá {{name}}, empresa: {{company}}';
    const result = interpolateTemplate(template, { name: 'João' });
    expect(result).toBe('Olá João, empresa: {{company}}');
  });

  it('should handle empty template', () => {
    expect(interpolateTemplate('', {})).toBe('');
  });

  it('should replace multiple occurrences', () => {
    const template = '{{name}} é {{name}}';
    const result = interpolateTemplate(template, { name: 'Test' });
    expect(result).toBe('Test é Test');
  });
});
