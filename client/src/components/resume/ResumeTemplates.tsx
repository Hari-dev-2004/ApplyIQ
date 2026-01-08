/**
 * ATS-Friendly Resume Templates
 * All templates use clean HTML/CSS for maximum ATS compatibility
 */

export interface ResumeData {
  name: string;
  contact: {
    phone?: string;
    email?: string;
    location?: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
  };
  objective?: string;
  education: Array<{
    degree: string;
    institution: string;
    date: string;
    location?: string;
    coursework?: string;
    gpa?: string;
  }>;
  skills: {
    technical_skills?: string[];
    soft_skills?: string[];
    tools?: string[];
    languages?: string[];
  };
  experience: Array<{
    title: string;
    company: string;
    location?: string;
    start_date: string;
    end_date: string;
    bullets: string[];
  }>;
  projects?: Array<{
    name: string;
    technologies?: string;
    description?: string;
    url?: string;
  }>;
  certifications?: Array<{
    name: string;
    issuer?: string;
    date?: string;
  }>;
  extra_activities?: string[];
  leadership?: string[];
}

export type TemplateType = 'classic' | 'modern' | 'minimal' | 'professional';

export const TEMPLATE_INFO: Record<TemplateType, { name: string; description: string }> = {
  classic: { name: 'Classic', description: 'Traditional ATS-friendly format' },
  modern: { name: 'Modern', description: 'Clean with subtle accents' },
  minimal: { name: 'Minimal', description: 'Simple and elegant' },
  professional: { name: 'Professional', description: 'Corporate style' },
};

// Base styles shared across all templates
const baseStyles = `
  @page { size: letter; margin: 0.5in; }
  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .no-print { display: none !important; }
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'Times New Roman', Times, Georgia, serif;
    font-size: 11pt;
    line-height: 1.3;
    color: #000;
    background: white;
  }
  .resume-container {
    max-width: 8.5in;
    margin: 0 auto;
    padding: 0.5in;
    background: white;
  }
  a { color: #0066cc; text-decoration: none; }
  a:hover { text-decoration: underline; }
  ul { margin: 0; padding-left: 18px; }
  li { margin: 2px 0; }
`;

// Classic Template - Traditional ATS format
export const classicTemplate = (data: ResumeData): string => {
  const contact = data.contact || {};
  const contactLine1 = [contact.phone, contact.location].filter(Boolean).join(' | ');
  const links = [
    contact.email ? `<a href="mailto:${contact.email}">${contact.email}</a>` : '',
    contact.linkedin ? `<a href="https://linkedin.com/in/${contact.linkedin}">linkedin.com/in/${contact.linkedin}</a>` : '',
    contact.github ? `<a href="https://github.com/${contact.github}">github.com/${contact.github}</a>` : '',
    contact.portfolio ? `<a href="${contact.portfolio}">${contact.portfolio}</a>` : '',
  ].filter(Boolean).join(' | ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${data.name} - Resume</title>
  <style>
    ${baseStyles}
    .header { text-align: center; margin-bottom: 12px; }
    .name { font-size: 22pt; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 4px; }
    .contact-line { font-size: 10pt; color: #333; margin: 2px 0; }
    .section { margin-top: 12px; }
    .section-title { font-size: 11pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #000; padding-bottom: 2px; margin-bottom: 6px; }
    .entry { margin-bottom: 8px; }
    .entry-row { display: flex; justify-content: space-between; align-items: baseline; }
    .entry-title { font-weight: bold; }
    .entry-date { color: #333; white-space: nowrap; }
    .entry-subtitle { display: flex; justify-content: space-between; font-style: italic; color: #333; }
    .entry-location { color: #0066cc; }
    .skills-table { width: 100%; }
    .skills-table td { padding: 2px 0; vertical-align: top; }
    .skills-label { font-weight: bold; width: 130px; }
    .project { margin-bottom: 6px; }
    .project-name { font-weight: bold; }
  </style>
</head>
<body>
  <div class="resume-container">
    <div class="header">
      <div class="name">${data.name}</div>
      ${contactLine1 ? `<div class="contact-line">${contactLine1}</div>` : ''}
      ${links ? `<div class="contact-line">${links}</div>` : ''}
    </div>

    ${data.objective ? `
    <div class="section">
      <div class="section-title">Objective</div>
      <p>${data.objective}</p>
    </div>` : ''}

    ${data.education?.length ? `
    <div class="section">
      <div class="section-title">Education</div>
      ${data.education.map(edu => `
      <div class="entry">
        <div class="entry-row">
          <span class="entry-title">${edu.degree}${edu.institution ? `, ${edu.institution}` : ''}</span>
          <span class="entry-date">${edu.date || ''}</span>
        </div>
        ${edu.coursework ? `<div>Relevant Coursework: ${edu.coursework}</div>` : ''}
        ${edu.gpa ? `<div>GPA: ${edu.gpa}</div>` : ''}
      </div>`).join('')}
    </div>` : ''}

    ${Object.values(data.skills || {}).some(arr => arr?.length) ? `
    <div class="section">
      <div class="section-title">Skills</div>
      <table class="skills-table">
        ${data.skills?.technical_skills?.length ? `<tr><td class="skills-label">Technical Skills</td><td>${data.skills.technical_skills.join(', ')}</td></tr>` : ''}
        ${data.skills?.tools?.length ? `<tr><td class="skills-label">Tools & Frameworks</td><td>${data.skills.tools.join(', ')}</td></tr>` : ''}
        ${data.skills?.languages?.length ? `<tr><td class="skills-label">Languages</td><td>${data.skills.languages.join(', ')}</td></tr>` : ''}
        ${data.skills?.soft_skills?.length ? `<tr><td class="skills-label">Soft Skills</td><td>${data.skills.soft_skills.join(', ')}</td></tr>` : ''}
      </table>
    </div>` : ''}

    ${data.experience?.length ? `
    <div class="section">
      <div class="section-title">Experience</div>
      ${data.experience.map(exp => `
      <div class="entry">
        <div class="entry-row">
          <span class="entry-title">${exp.title}</span>
          <span class="entry-date">${exp.start_date}${exp.end_date ? ` - ${exp.end_date}` : ''}</span>
        </div>
        <div class="entry-subtitle">
          <span>${exp.company}</span>
          <span class="entry-location">${exp.location || ''}</span>
        </div>
        ${exp.bullets?.length ? `<ul>${exp.bullets.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
      </div>`).join('')}
    </div>` : ''}

    ${data.projects?.length ? `
    <div class="section">
      <div class="section-title">Projects</div>
      ${data.projects.map(proj => `
      <div class="project">
        <span class="project-name">${proj.name}.</span>
        ${proj.technologies ? ` Built with ${proj.technologies}.` : ''}
        ${proj.description || ''}
        ${proj.url ? ` (<a href="${proj.url}">Link</a>)` : ''}
      </div>`).join('')}
    </div>` : ''}

    ${data.certifications?.length ? `
    <div class="section">
      <div class="section-title">Certifications</div>
      <ul>
        ${data.certifications.map(cert => `<li>${cert.name}${cert.issuer ? ` - ${cert.issuer}` : ''}${cert.date ? ` (${cert.date})` : ''}</li>`).join('')}
      </ul>
    </div>` : ''}

    ${data.extra_activities?.length ? `
    <div class="section">
      <div class="section-title">Extra-Curricular Activities</div>
      <ul>${data.extra_activities.map(a => `<li>${a}</li>`).join('')}</ul>
    </div>` : ''}

    ${data.leadership?.length ? `
    <div class="section">
      <div class="section-title">Leadership</div>
      <ul>${data.leadership.map(l => `<li>${l}</li>`).join('')}</ul>
    </div>` : ''}
  </div>
</body>
</html>`;
};


// Modern Template - Clean with blue accents
export const modernTemplate = (data: ResumeData): string => {
  const contact = data.contact || {};
  const contactItems = [
    contact.phone,
    contact.email ? `<a href="mailto:${contact.email}">${contact.email}</a>` : '',
    contact.location,
    contact.linkedin ? `<a href="https://linkedin.com/in/${contact.linkedin}">LinkedIn</a>` : '',
    contact.github ? `<a href="https://github.com/${contact.github}">GitHub</a>` : '',
  ].filter(Boolean).join(' • ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${data.name} - Resume</title>
  <style>
    ${baseStyles}
    body { font-family: 'Calibri', 'Helvetica Neue', Arial, sans-serif; }
    .header { border-bottom: 3px solid #2563eb; padding-bottom: 12px; margin-bottom: 16px; }
    .name { font-size: 28pt; font-weight: bold; color: #1e40af; margin-bottom: 6px; }
    .contact-line { font-size: 10pt; color: #4b5563; }
    .section { margin-top: 14px; }
    .section-title { font-size: 12pt; font-weight: bold; color: #2563eb; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; padding-bottom: 4px; border-bottom: 2px solid #e5e7eb; }
    .entry { margin-bottom: 10px; }
    .entry-row { display: flex; justify-content: space-between; align-items: baseline; }
    .entry-title { font-weight: bold; font-size: 11pt; }
    .entry-date { color: #6b7280; font-size: 10pt; }
    .entry-subtitle { color: #4b5563; font-size: 10pt; margin-top: 2px; }
    .entry-company { font-weight: 600; }
    ul { margin-top: 4px; }
    li { font-size: 10pt; margin: 3px 0; }
    .skills-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .skill-category { margin-bottom: 4px; }
    .skill-label { font-weight: bold; color: #2563eb; font-size: 10pt; }
    .skill-items { font-size: 10pt; color: #374151; }
    .project { margin-bottom: 8px; font-size: 10pt; }
    .project-name { font-weight: bold; color: #1e40af; }
  </style>
</head>
<body>
  <div class="resume-container">
    <div class="header">
      <div class="name">${data.name}</div>
      <div class="contact-line">${contactItems}</div>
    </div>

    ${data.objective ? `
    <div class="section">
      <div class="section-title">Professional Summary</div>
      <p style="font-size: 10pt; color: #374151;">${data.objective}</p>
    </div>` : ''}

    ${data.experience?.length ? `
    <div class="section">
      <div class="section-title">Professional Experience</div>
      ${data.experience.map(exp => `
      <div class="entry">
        <div class="entry-row">
          <span class="entry-title">${exp.title}</span>
          <span class="entry-date">${exp.start_date} - ${exp.end_date || 'Present'}</span>
        </div>
        <div class="entry-subtitle">
          <span class="entry-company">${exp.company}</span>${exp.location ? ` • ${exp.location}` : ''}
        </div>
        ${exp.bullets?.length ? `<ul>${exp.bullets.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
      </div>`).join('')}
    </div>` : ''}

    ${Object.values(data.skills || {}).some(arr => arr?.length) ? `
    <div class="section">
      <div class="section-title">Skills</div>
      <div class="skills-grid">
        ${data.skills?.technical_skills?.length ? `<div class="skill-category"><span class="skill-label">Technical: </span><span class="skill-items">${data.skills.technical_skills.join(', ')}</span></div>` : ''}
        ${data.skills?.tools?.length ? `<div class="skill-category"><span class="skill-label">Tools: </span><span class="skill-items">${data.skills.tools.join(', ')}</span></div>` : ''}
        ${data.skills?.languages?.length ? `<div class="skill-category"><span class="skill-label">Languages: </span><span class="skill-items">${data.skills.languages.join(', ')}</span></div>` : ''}
        ${data.skills?.soft_skills?.length ? `<div class="skill-category"><span class="skill-label">Soft Skills: </span><span class="skill-items">${data.skills.soft_skills.join(', ')}</span></div>` : ''}
      </div>
    </div>` : ''}

    ${data.education?.length ? `
    <div class="section">
      <div class="section-title">Education</div>
      ${data.education.map(edu => `
      <div class="entry">
        <div class="entry-row">
          <span class="entry-title">${edu.degree}</span>
          <span class="entry-date">${edu.date || ''}</span>
        </div>
        <div class="entry-subtitle">${edu.institution}${edu.gpa ? ` • GPA: ${edu.gpa}` : ''}</div>
      </div>`).join('')}
    </div>` : ''}

    ${data.projects?.length ? `
    <div class="section">
      <div class="section-title">Projects</div>
      ${data.projects.map(proj => `
      <div class="project">
        <span class="project-name">${proj.name}</span>
        ${proj.technologies ? ` | ${proj.technologies}` : ''}
        <br/>${proj.description || ''}
        ${proj.url ? ` <a href="${proj.url}">[Link]</a>` : ''}
      </div>`).join('')}
    </div>` : ''}

    ${data.certifications?.length ? `
    <div class="section">
      <div class="section-title">Certifications</div>
      <ul>${data.certifications.map(cert => `<li>${cert.name}${cert.issuer ? ` - ${cert.issuer}` : ''}${cert.date ? ` (${cert.date})` : ''}</li>`).join('')}</ul>
    </div>` : ''}
  </div>
</body>
</html>`;
};

// Minimal Template - Simple and elegant
export const minimalTemplate = (data: ResumeData): string => {
  const contact = data.contact || {};
  const contactItems = [contact.email, contact.phone, contact.location, contact.linkedin, contact.github].filter(Boolean);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${data.name} - Resume</title>
  <style>
    ${baseStyles}
    body { font-family: 'Georgia', 'Times New Roman', serif; font-size: 10.5pt; }
    .header { margin-bottom: 20px; }
    .name { font-size: 24pt; font-weight: normal; letter-spacing: 3px; text-transform: uppercase; margin-bottom: 8px; }
    .contact-line { font-size: 9pt; color: #666; letter-spacing: 1px; }
    .section { margin-top: 16px; }
    .section-title { font-size: 9pt; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; color: #333; margin-bottom: 10px; }
    .entry { margin-bottom: 12px; }
    .entry-header { margin-bottom: 4px; }
    .entry-title { font-weight: bold; }
    .entry-meta { font-size: 9pt; color: #666; }
    ul { margin-top: 4px; }
    li { margin: 3px 0; font-size: 10pt; }
    .skills-list { font-size: 10pt; line-height: 1.6; }
    .divider { border-top: 1px solid #ddd; margin: 16px 0; }
  </style>
</head>
<body>
  <div class="resume-container">
    <div class="header">
      <div class="name">${data.name}</div>
      <div class="contact-line">${contactItems.join(' · ')}</div>
    </div>

    ${data.objective ? `
    <div class="section">
      <div class="section-title">About</div>
      <p>${data.objective}</p>
    </div>
    <div class="divider"></div>` : ''}

    ${data.experience?.length ? `
    <div class="section">
      <div class="section-title">Experience</div>
      ${data.experience.map(exp => `
      <div class="entry">
        <div class="entry-header">
          <span class="entry-title">${exp.title}</span> at ${exp.company}
        </div>
        <div class="entry-meta">${exp.location || ''} · ${exp.start_date} - ${exp.end_date || 'Present'}</div>
        ${exp.bullets?.length ? `<ul>${exp.bullets.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
      </div>`).join('')}
    </div>
    <div class="divider"></div>` : ''}

    ${data.education?.length ? `
    <div class="section">
      <div class="section-title">Education</div>
      ${data.education.map(edu => `
      <div class="entry">
        <div class="entry-title">${edu.degree}</div>
        <div class="entry-meta">${edu.institution} · ${edu.date || ''}</div>
      </div>`).join('')}
    </div>
    <div class="divider"></div>` : ''}

    ${Object.values(data.skills || {}).some(arr => arr?.length) ? `
    <div class="section">
      <div class="section-title">Skills</div>
      <div class="skills-list">
        ${[
          ...(data.skills?.technical_skills || []),
          ...(data.skills?.tools || []),
          ...(data.skills?.languages || []),
          ...(data.skills?.soft_skills || [])
        ].join(' · ')}
      </div>
    </div>` : ''}

    ${data.projects?.length ? `
    <div class="divider"></div>
    <div class="section">
      <div class="section-title">Projects</div>
      ${data.projects.map(proj => `
      <div class="entry">
        <span class="entry-title">${proj.name}</span>
        ${proj.description ? ` — ${proj.description}` : ''}
      </div>`).join('')}
    </div>` : ''}
  </div>
</body>
</html>`;
};

// Professional Template - Corporate style
export const professionalTemplate = (data: ResumeData): string => {
  const contact = data.contact || {};

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${data.name} - Resume</title>
  <style>
    ${baseStyles}
    body { font-family: 'Arial', 'Helvetica', sans-serif; font-size: 10pt; }
    .resume-container { display: grid; grid-template-columns: 200px 1fr; gap: 20px; }
    .sidebar { background: #1f2937; color: white; padding: 20px; margin: -0.5in; margin-right: 0; }
    .main { padding-right: 10px; }
    .name { font-size: 20pt; font-weight: bold; margin-bottom: 8px; }
    .contact-item { font-size: 9pt; margin: 6px 0; color: #d1d5db; }
    .contact-item a { color: #93c5fd; }
    .sidebar-section { margin-top: 20px; }
    .sidebar-title { font-size: 10pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: #93c5fd; margin-bottom: 8px; border-bottom: 1px solid #4b5563; padding-bottom: 4px; }
    .skill-item { font-size: 9pt; margin: 4px 0; color: #e5e7eb; }
    .section { margin-bottom: 16px; }
    .section-title { font-size: 11pt; font-weight: bold; color: #1f2937; text-transform: uppercase; letter-spacing: 1px; border-bottom: 2px solid #1f2937; padding-bottom: 4px; margin-bottom: 10px; }
    .entry { margin-bottom: 12px; }
    .entry-row { display: flex; justify-content: space-between; }
    .entry-title { font-weight: bold; font-size: 10pt; }
    .entry-date { font-size: 9pt; color: #6b7280; }
    .entry-company { font-size: 10pt; color: #4b5563; font-style: italic; }
    ul { margin: 4px 0; padding-left: 16px; }
    li { font-size: 9pt; margin: 2px 0; }
  </style>
</head>
<body>
  <div class="resume-container">
    <div class="sidebar">
      <div class="name">${data.name}</div>
      
      <div class="sidebar-section">
        <div class="sidebar-title">Contact</div>
        ${contact.email ? `<div class="contact-item">📧 <a href="mailto:${contact.email}">${contact.email}</a></div>` : ''}
        ${contact.phone ? `<div class="contact-item">📱 ${contact.phone}</div>` : ''}
        ${contact.location ? `<div class="contact-item">📍 ${contact.location}</div>` : ''}
        ${contact.linkedin ? `<div class="contact-item">💼 <a href="https://linkedin.com/in/${contact.linkedin}">LinkedIn</a></div>` : ''}
        ${contact.github ? `<div class="contact-item">💻 <a href="https://github.com/${contact.github}">GitHub</a></div>` : ''}
      </div>

      ${Object.values(data.skills || {}).some(arr => arr?.length) ? `
      <div class="sidebar-section">
        <div class="sidebar-title">Skills</div>
        ${data.skills?.technical_skills?.map(s => `<div class="skill-item">• ${s}</div>`).join('') || ''}
        ${data.skills?.tools?.map(s => `<div class="skill-item">• ${s}</div>`).join('') || ''}
        ${data.skills?.languages?.map(s => `<div class="skill-item">• ${s}</div>`).join('') || ''}
      </div>` : ''}

      ${data.certifications?.length ? `
      <div class="sidebar-section">
        <div class="sidebar-title">Certifications</div>
        ${data.certifications.map(c => `<div class="skill-item">• ${c.name}</div>`).join('')}
      </div>` : ''}
    </div>

    <div class="main">
      ${data.objective ? `
      <div class="section">
        <div class="section-title">Professional Summary</div>
        <p style="font-size: 10pt;">${data.objective}</p>
      </div>` : ''}

      ${data.experience?.length ? `
      <div class="section">
        <div class="section-title">Work Experience</div>
        ${data.experience.map(exp => `
        <div class="entry">
          <div class="entry-row">
            <span class="entry-title">${exp.title}</span>
            <span class="entry-date">${exp.start_date} - ${exp.end_date || 'Present'}</span>
          </div>
          <div class="entry-company">${exp.company}${exp.location ? `, ${exp.location}` : ''}</div>
          ${exp.bullets?.length ? `<ul>${exp.bullets.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
        </div>`).join('')}
      </div>` : ''}

      ${data.education?.length ? `
      <div class="section">
        <div class="section-title">Education</div>
        ${data.education.map(edu => `
        <div class="entry">
          <div class="entry-row">
            <span class="entry-title">${edu.degree}</span>
            <span class="entry-date">${edu.date || ''}</span>
          </div>
          <div class="entry-company">${edu.institution}</div>
        </div>`).join('')}
      </div>` : ''}

      ${data.projects?.length ? `
      <div class="section">
        <div class="section-title">Projects</div>
        ${data.projects.map(proj => `
        <div class="entry">
          <span class="entry-title">${proj.name}</span>
          ${proj.technologies ? ` (${proj.technologies})` : ''}
          <p style="font-size: 9pt; margin-top: 2px;">${proj.description || ''}</p>
        </div>`).join('')}
      </div>` : ''}
    </div>
  </div>
</body>
</html>`;
};

// Template generator function
export const generateResumeHTML = (data: ResumeData, template: TemplateType): string => {
  switch (template) {
    case 'modern':
      return modernTemplate(data);
    case 'minimal':
      return minimalTemplate(data);
    case 'professional':
      return professionalTemplate(data);
    case 'classic':
    default:
      return classicTemplate(data);
  }
};
