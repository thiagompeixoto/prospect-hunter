import { describe, it, expect } from 'vitest';
import { mapInstagramToLead, mapLinkedInToLead } from '@/lib/scraper/mapper';

describe('mapInstagramToLead', () => {
  it('should map Instagram profile to Lead schema', () => {
    const raw = {
      username: 'mariasilva',
      fullName: 'Maria Silva',
      biography: 'CEO at Agência MK',
      followersCount: 12500,
      url: 'https://instagram.com/mariasilva',
      businessEmail: 'maria@agenciamk.com',
      city: 'São Paulo',
      businessCategoryName: 'Marketing',
    };

    const lead = mapInstagramToLead(raw);
    expect(lead.name).toBe('Maria Silva');
    expect(lead.source).toBe('instagram');
    expect(lead.profileUrl).toBe('https://instagram.com/mariasilva');
    expect(lead.bio).toBe('CEO at Agência MK');
    expect(lead.followers).toBe(12500);
    expect(lead.email).toBe('maria@agenciamk.com');
    expect(lead.status).toBe('new');
    expect(lead.id).toBeDefined();
    expect(lead.collectedAt).toBeDefined();
  });

  it('should fallback to username when fullName is missing', () => {
    const lead = mapInstagramToLead({ username: 'testuser' });
    expect(lead.name).toBe('testuser');
  });

  it('should generate profile URL from username when url is missing', () => {
    const lead = mapInstagramToLead({ username: 'testuser' });
    expect(lead.profileUrl).toBe('https://instagram.com/testuser');
  });
});

describe('mapLinkedInToLead', () => {
  it('should map LinkedIn profile to Lead schema', () => {
    const raw = {
      firstName: 'João',
      lastName: 'Santos',
      headline: 'CTO at TechCo',
      companyName: 'TechCo',
      position: 'CTO',
      industry: 'Technology',
      location: 'Rio de Janeiro',
      profileUrl: 'https://linkedin.com/in/joaosantos',
      connectionCount: 500,
    };

    const lead = mapLinkedInToLead(raw);
    expect(lead.name).toBe('João Santos');
    expect(lead.source).toBe('linkedin');
    expect(lead.profileUrl).toBe('https://linkedin.com/in/joaosantos');
    expect(lead.company).toBe('TechCo');
    expect(lead.role).toBe('CTO');
    expect(lead.sector).toBe('Technology');
    expect(lead.status).toBe('new');
  });

  it('should handle missing name fields', () => {
    const lead = mapLinkedInToLead({});
    expect(lead.name).toBe('Unknown');
  });
});
