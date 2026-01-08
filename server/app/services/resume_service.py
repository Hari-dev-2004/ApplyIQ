"""
Resume Generation Service
Generates ATS-optimized resumes using HTML/CSS templates.
No LaTeX - pure HTML for easy PDF export via browser.
"""
from typing import Dict, List, Optional
import json


class ResumeService:
    """Service for generating HTML resumes from structured data."""
    
    def __init__(self):
        print("✓ Resume Service initialized")
    
    def generate_html_resume(self, resume_data: Dict, template: str = "professional") -> str:
        """Generate HTML resume from structured data using specified template."""
        templates = {
            "professional": self._template_professional,
            "modern": self._template_modern,
            "minimal": self._template_minimal,
            "executive": self._template_executive,
        }
        
        template_func = templates.get(template, self._template_professional)
        return template_func(resume_data)
    
    def _get_base_styles(self) -> str:
        """Common base styles for all templates."""
        return """
        @page { size: letter; margin: 0; }
        @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .no-print { display: none !important; }
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Times New Roman', Times, Georgia, serif;
            line-height: 1.3;
            color: #000;
            background: white;
        }
        .resume-container {
            max-width: 8.5in;
            margin: 0 auto;
            padding: 0.5in 0.6in;
            background: white;
        }
        a { color: #0066cc; text-decoration: none; }
        a:hover { text-decoration: underline; }
        ul { margin: 0; padding-left: 18px; }
        li { margin: 2px 0; }
        """
    
    def _template_professional(self, data: Dict) -> str:
        """Professional template - Classic FAANGPATH style."""
        name = data.get('name', 'Your Name')
        contact = data.get('contact', {})
        
        # Contact lines
        contact_line1 = ' ◇ '.join(filter(None, [
            contact.get('phone', ''),
            contact.get('location', '')
        ]))
        
        links = []
        if contact.get('email'):
            links.append(f'<a href="mailto:{contact["email"]}">{contact["email"]}</a>')
        if contact.get('linkedin'):
            ln = contact['linkedin']
            url = ln if ln.startswith('http') else f"https://linkedin.com/in/{ln}"
            display = ln if 'linkedin' in ln else f"linkedin.com/in/{ln}"
            links.append(f'<a href="{url}">{display}</a>')
        if contact.get('github'):
            gh = contact['github']
            url = gh if gh.startswith('http') else f"https://github.com/{gh}"
            display = gh if 'github' in gh else f"github.com/{gh}"
            links.append(f'<a href="{url}">{display}</a>')
        if contact.get('portfolio'):
            p = contact['portfolio']
            url = p if p.startswith('http') else f"https://{p}"
            links.append(f'<a href="{url}">{p}</a>')
        contact_line2 = ' ◇ '.join(links)
        
        html = f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{name} - Resume</title>
    <style>
        {self._get_base_styles()}
        .header {{ text-align: center; margin-bottom: 12px; }}
        .name {{ font-size: 22pt; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 6px; }}
        .contact-line {{ font-size: 10pt; color: #333; margin: 3px 0; }}
        .section {{ margin-top: 14px; }}
        .section-title {{ font-size: 11pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #000; padding-bottom: 3px; margin-bottom: 8px; }}
        .entry {{ margin-bottom: 12px; }}
        .entry-row {{ display: flex; justify-content: space-between; align-items: baseline; }}
        .entry-title {{ font-weight: bold; font-size: 11pt; }}
        .entry-date {{ font-size: 10pt; color: #333; }}
        .entry-subtitle {{ display: flex; justify-content: space-between; margin-top: 2px; }}
        .entry-company {{ font-style: italic; font-size: 10pt; color: #333; }}
        .entry-location {{ font-style: italic; font-size: 10pt; color: #0066cc; }}
        .bullets {{ font-size: 10pt; margin-top: 4px; }}
        .bullets li {{ margin: 3px 0; line-height: 1.35; }}
        .skills-table {{ width: 100%; font-size: 10pt; }}
        .skills-table td {{ padding: 3px 0; vertical-align: top; }}
        .skills-label {{ font-weight: bold; width: 130px; }}
        .project {{ margin-bottom: 8px; font-size: 10pt; }}
        .project-name {{ font-weight: bold; }}
        .activity-list {{ font-size: 10pt; }}
        .activity-list li {{ margin: 4px 0; line-height: 1.35; }}
    </style>
</head>
<body>
    <div class="resume-container">
        <div class="header">
            <div class="name">{name}</div>
            <div class="contact-line">{contact_line1}</div>
            <div class="contact-line">{contact_line2}</div>
        </div>
'''
        
        # Objective
        objective = data.get('objective', '') or data.get('summary', '')
        if objective:
            html += f'''
        <div class="section">
            <div class="section-title">OBJECTIVE</div>
            <p style="font-size: 10pt;">{objective}</p>
        </div>
'''
        
        # Education
        education = data.get('education', [])
        if education:
            html += '        <div class="section">\n            <div class="section-title">EDUCATION</div>\n'
            for edu in education:
                if isinstance(edu, dict):
                    degree = edu.get('degree', '')
                    institution = edu.get('institution', '')
                    date = edu.get('date', '') or f"{edu.get('start_date', '')} - {edu.get('end_date', '')}"
                    coursework = edu.get('coursework', '')
                    html += f'''            <div class="entry">
                <div class="entry-row">
                    <span class="entry-title">{degree}, {institution}</span>
                    <span class="entry-date">{date}</span>
                </div>
'''
                    if coursework:
                        html += f'                <div style="font-size: 10pt; margin-top: 2px;">Relevant Coursework: {coursework}</div>\n'
                    html += '            </div>\n'
            html += '        </div>\n'
        
        # Skills
        skills = data.get('skills', {})
        if skills and isinstance(skills, dict):
            html += '        <div class="section">\n            <div class="section-title">SKILLS</div>\n            <table class="skills-table">\n'
            for key, label in [('technical_skills', 'Technical Skills'), ('soft_skills', 'Soft Skills'),
                              ('tools', 'Tools & Frameworks'), ('languages', 'Languages')]:
                vals = skills.get(key, [])
                if vals:
                    vals_str = ', '.join(vals) if isinstance(vals, list) else str(vals)
                    html += f'                <tr><td class="skills-label">{label}</td><td>{vals_str}</td></tr>\n'
            html += '            </table>\n        </div>\n'
        
        # Experience
        experience = data.get('experience', [])
        if experience:
            html += '        <div class="section">\n            <div class="section-title">EXPERIENCE</div>\n'
            for exp in experience:
                if isinstance(exp, dict):
                    title = exp.get('title', '')
                    company = exp.get('company', '')
                    location = exp.get('location', '')
                    date_range = exp.get('date', '') or f"{exp.get('start_date', '')} - {exp.get('end_date', '')}"
                    bullets = exp.get('bullets', [])
                    
                    html += f'''            <div class="entry">
                <div class="entry-row">
                    <span class="entry-title">{title}</span>
                    <span class="entry-date">{date_range}</span>
                </div>
                <div class="entry-subtitle">
                    <span class="entry-company">{company}</span>
                    <span class="entry-location">{location}</span>
                </div>
'''
                    if bullets:
                        html += '                <ul class="bullets">\n'
                        for bullet in bullets:
                            html += f'                    <li>{bullet}</li>\n'
                        html += '                </ul>\n'
                    html += '            </div>\n'
            html += '        </div>\n'
        
        # Projects
        projects = data.get('projects', [])
        if projects:
            html += '        <div class="section">\n            <div class="section-title">PROJECTS</div>\n'
            for proj in projects:
                if isinstance(proj, dict):
                    pname = proj.get('name', '')
                    tech = proj.get('technologies', '')
                    desc = proj.get('description', '')
                    url = proj.get('url', '')
                    html += f'            <div class="project"><span class="project-name">{pname}.</span>'
                    if tech:
                        html += f' Built using {tech}.'
                    if desc:
                        html += f' {desc}'
                    if url:
                        html += f' (<a href="{url}">Try it here</a>)'
                    html += '</div>\n'
            html += '        </div>\n'
        
        # Extra Activities
        activities = data.get('extra_activities', [])
        if activities:
            html += '        <div class="section">\n            <div class="section-title">EXTRA-CURRICULAR ACTIVITIES</div>\n            <ul class="activity-list">\n'
            for activity in activities:
                html += f'                <li>{activity}</li>\n'
            html += '            </ul>\n        </div>\n'
        
        # Leadership
        leadership = data.get('leadership', [])
        if leadership:
            html += '        <div class="section">\n            <div class="section-title">LEADERSHIP</div>\n            <ul class="activity-list">\n'
            for item in leadership:
                html += f'                <li>{item}</li>\n'
            html += '            </ul>\n        </div>\n'
        
        # Certifications
        certifications = data.get('certifications', [])
        if certifications:
            html += '        <div class="section">\n            <div class="section-title">CERTIFICATIONS</div>\n            <ul class="activity-list">\n'
            for cert in certifications:
                if isinstance(cert, dict):
                    text = cert.get('name', '')
                    if cert.get('issuer'):
                        text += f" - {cert['issuer']}"
                    if cert.get('date'):
                        text += f" ({cert['date']})"
                else:
                    text = str(cert)
                html += f'                <li>{text}</li>\n'
            html += '            </ul>\n        </div>\n'
        
        html += '''    </div>
</body>
</html>'''
        return html

    
    def _template_modern(self, data: Dict) -> str:
        """Modern template - Clean with accent colors."""
        name = data.get('name', 'Your Name')
        contact = data.get('contact', {})
        
        html = f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{name} - Resume</title>
    <style>
        {self._get_base_styles()}
        body {{ font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; }}
        .resume-container {{ padding: 0.4in 0.5in; }}
        .header {{ border-left: 4px solid #2563eb; padding-left: 16px; margin-bottom: 20px; }}
        .name {{ font-size: 28pt; font-weight: 700; color: #1e293b; margin-bottom: 8px; }}
        .contact-line {{ font-size: 10pt; color: #64748b; margin: 2px 0; }}
        .contact-line a {{ color: #2563eb; }}
        .section {{ margin-top: 16px; }}
        .section-title {{ font-size: 12pt; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px; padding-bottom: 4px; border-bottom: 2px solid #e2e8f0; }}
        .entry {{ margin-bottom: 14px; }}
        .entry-row {{ display: flex; justify-content: space-between; align-items: baseline; }}
        .entry-title {{ font-weight: 600; font-size: 11pt; color: #1e293b; }}
        .entry-date {{ font-size: 10pt; color: #64748b; background: #f1f5f9; padding: 2px 8px; border-radius: 4px; }}
        .entry-company {{ font-size: 10pt; color: #475569; margin-top: 2px; }}
        .entry-location {{ color: #2563eb; }}
        .bullets {{ font-size: 10pt; color: #334155; margin-top: 6px; }}
        .bullets li {{ margin: 4px 0; }}
        .skills-grid {{ display: flex; flex-wrap: wrap; gap: 8px; }}
        .skill-tag {{ background: #eff6ff; color: #1d4ed8; padding: 4px 10px; border-radius: 4px; font-size: 9pt; }}
        .project {{ margin-bottom: 10px; padding: 10px; background: #f8fafc; border-radius: 6px; }}
        .project-name {{ font-weight: 600; color: #1e293b; }}
    </style>
</head>
<body>
    <div class="resume-container">
        <div class="header">
            <div class="name">{name}</div>
            <div class="contact-line">{contact.get('email', '')} | {contact.get('phone', '')} | {contact.get('location', '')}</div>
            <div class="contact-line">
                {f'<a href="https://linkedin.com/in/{contact.get("linkedin", "")}">{contact.get("linkedin", "")}</a>' if contact.get('linkedin') else ''}
                {f' | <a href="https://github.com/{contact.get("github", "")}">{contact.get("github", "")}</a>' if contact.get('github') else ''}
            </div>
        </div>
'''
        
        # Objective
        objective = data.get('objective', '') or data.get('summary', '')
        if objective:
            html += f'''
        <div class="section">
            <div class="section-title">Summary</div>
            <p style="font-size: 10pt; color: #334155; line-height: 1.5;">{objective}</p>
        </div>
'''
        
        # Experience
        for exp in data.get('experience', []):
            if not html.__contains__('EXPERIENCE'):
                html += '        <div class="section">\n            <div class="section-title">Experience</div>\n'
            title = exp.get('title', '')
            company = exp.get('company', '')
            location = exp.get('location', '')
            date_range = exp.get('date', '') or f"{exp.get('start_date', '')} - {exp.get('end_date', '')}"
            html += f'''            <div class="entry">
                <div class="entry-row">
                    <span class="entry-title">{title}</span>
                    <span class="entry-date">{date_range}</span>
                </div>
                <div class="entry-company">{company} <span class="entry-location">• {location}</span></div>
                <ul class="bullets">
'''
            for bullet in exp.get('bullets', []):
                html += f'                    <li>{bullet}</li>\n'
            html += '                </ul>\n            </div>\n'
        if data.get('experience'):
            html += '        </div>\n'
        
        # Skills
        skills = data.get('skills', {})
        if skills:
            html += '        <div class="section">\n            <div class="section-title">Skills</div>\n            <div class="skills-grid">\n'
            all_skills = []
            for key in ['technical_skills', 'soft_skills', 'tools', 'languages']:
                vals = skills.get(key, [])
                if isinstance(vals, list):
                    all_skills.extend(vals)
                elif vals:
                    all_skills.append(vals)
            for skill in all_skills:
                html += f'                <span class="skill-tag">{skill}</span>\n'
            html += '            </div>\n        </div>\n'
        
        # Education
        for edu in data.get('education', []):
            if not html.__contains__('Education'):
                html += '        <div class="section">\n            <div class="section-title">Education</div>\n'
            html += f'''            <div class="entry">
                <div class="entry-row">
                    <span class="entry-title">{edu.get('degree', '')}</span>
                    <span class="entry-date">{edu.get('date', '')}</span>
                </div>
                <div class="entry-company">{edu.get('institution', '')}</div>
            </div>
'''
        if data.get('education'):
            html += '        </div>\n'
        
        html += '''    </div>
</body>
</html>'''
        return html
    
    def _template_minimal(self, data: Dict) -> str:
        """Minimal template - Clean and simple."""
        name = data.get('name', 'Your Name')
        contact = data.get('contact', {})
        
        html = f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{name} - Resume</title>
    <style>
        {self._get_base_styles()}
        body {{ font-family: 'Georgia', serif; font-size: 10pt; }}
        .resume-container {{ padding: 0.6in; max-width: 7.5in; }}
        .header {{ text-align: center; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid #ccc; }}
        .name {{ font-size: 24pt; font-weight: normal; letter-spacing: 3px; margin-bottom: 8px; }}
        .contact-line {{ font-size: 9pt; color: #666; margin: 4px 0; }}
        .section {{ margin-top: 20px; }}
        .section-title {{ font-size: 10pt; font-weight: bold; letter-spacing: 2px; margin-bottom: 12px; color: #333; }}
        .entry {{ margin-bottom: 16px; }}
        .entry-header {{ margin-bottom: 4px; }}
        .entry-title {{ font-weight: bold; }}
        .entry-meta {{ font-size: 9pt; color: #666; font-style: italic; }}
        .bullets {{ margin-top: 6px; padding-left: 16px; }}
        .bullets li {{ margin: 4px 0; line-height: 1.4; }}
    </style>
</head>
<body>
    <div class="resume-container">
        <div class="header">
            <div class="name">{name.upper()}</div>
            <div class="contact-line">{contact.get('email', '')} • {contact.get('phone', '')} • {contact.get('location', '')}</div>
        </div>
'''
        
        # Summary
        if data.get('objective') or data.get('summary'):
            html += f'''        <div class="section">
            <div class="section-title">PROFILE</div>
            <p>{data.get('objective', '') or data.get('summary', '')}</p>
        </div>
'''
        
        # Experience
        if data.get('experience'):
            html += '        <div class="section">\n            <div class="section-title">EXPERIENCE</div>\n'
            for exp in data.get('experience', []):
                html += f'''            <div class="entry">
                <div class="entry-header">
                    <span class="entry-title">{exp.get('title', '')}</span> — {exp.get('company', '')}
                </div>
                <div class="entry-meta">{exp.get('location', '')} | {exp.get('start_date', '')} - {exp.get('end_date', '')}</div>
                <ul class="bullets">
'''
                for bullet in exp.get('bullets', []):
                    html += f'                    <li>{bullet}</li>\n'
                html += '                </ul>\n            </div>\n'
            html += '        </div>\n'
        
        # Education
        if data.get('education'):
            html += '        <div class="section">\n            <div class="section-title">EDUCATION</div>\n'
            for edu in data.get('education', []):
                html += f'''            <div class="entry">
                <div class="entry-header">
                    <span class="entry-title">{edu.get('degree', '')}</span> — {edu.get('institution', '')}
                </div>
                <div class="entry-meta">{edu.get('date', '')}</div>
            </div>
'''
            html += '        </div>\n'
        
        # Skills
        skills = data.get('skills', {})
        if skills:
            html += '        <div class="section">\n            <div class="section-title">SKILLS</div>\n            <p>'
            all_skills = []
            for key in ['technical_skills', 'tools', 'languages', 'soft_skills']:
                vals = skills.get(key, [])
                if isinstance(vals, list):
                    all_skills.extend(vals)
            html += ' • '.join(all_skills)
            html += '</p>\n        </div>\n'
        
        html += '''    </div>
</body>
</html>'''
        return html
    
    def _template_executive(self, data: Dict) -> str:
        """Executive template - Bold and professional."""
        name = data.get('name', 'Your Name')
        contact = data.get('contact', {})
        
        html = f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{name} - Resume</title>
    <style>
        {self._get_base_styles()}
        body {{ font-family: 'Cambria', 'Georgia', serif; }}
        .resume-container {{ padding: 0.5in; }}
        .header {{ background: #1a1a2e; color: white; padding: 24px; margin: -0.5in -0.5in 20px -0.5in; }}
        .name {{ font-size: 28pt; font-weight: bold; margin-bottom: 8px; }}
        .title {{ font-size: 12pt; color: #a0a0a0; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 2px; }}
        .contact-line {{ font-size: 10pt; color: #d0d0d0; }}
        .contact-line a {{ color: #60a5fa; }}
        .section {{ margin-top: 18px; }}
        .section-title {{ font-size: 12pt; font-weight: bold; color: #1a1a2e; text-transform: uppercase; letter-spacing: 1px; padding-bottom: 6px; border-bottom: 2px solid #1a1a2e; margin-bottom: 12px; }}
        .entry {{ margin-bottom: 14px; }}
        .entry-row {{ display: flex; justify-content: space-between; }}
        .entry-title {{ font-weight: bold; font-size: 11pt; color: #1a1a2e; }}
        .entry-date {{ font-size: 10pt; color: #666; }}
        .entry-company {{ font-size: 10pt; color: #444; margin-top: 2px; }}
        .bullets {{ font-size: 10pt; margin-top: 6px; }}
        .bullets li {{ margin: 4px 0; line-height: 1.4; }}
        .two-column {{ display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }}
    </style>
</head>
<body>
    <div class="resume-container">
        <div class="header">
            <div class="name">{name}</div>
            <div class="contact-line">{contact.get('email', '')} | {contact.get('phone', '')} | {contact.get('location', '')}</div>
        </div>
'''
        
        # Summary
        if data.get('objective') or data.get('summary'):
            html += f'''        <div class="section">
            <div class="section-title">Executive Summary</div>
            <p style="font-size: 10pt; line-height: 1.5;">{data.get('objective', '') or data.get('summary', '')}</p>
        </div>
'''
        
        # Experience
        if data.get('experience'):
            html += '        <div class="section">\n            <div class="section-title">Professional Experience</div>\n'
            for exp in data.get('experience', []):
                html += f'''            <div class="entry">
                <div class="entry-row">
                    <span class="entry-title">{exp.get('title', '')}</span>
                    <span class="entry-date">{exp.get('start_date', '')} - {exp.get('end_date', '')}</span>
                </div>
                <div class="entry-company">{exp.get('company', '')} — {exp.get('location', '')}</div>
                <ul class="bullets">
'''
                for bullet in exp.get('bullets', []):
                    html += f'                    <li>{bullet}</li>\n'
                html += '                </ul>\n            </div>\n'
            html += '        </div>\n'
        
        # Two column section for Education and Skills
        html += '        <div class="two-column">\n'
        
        # Education
        if data.get('education'):
            html += '            <div class="section">\n                <div class="section-title">Education</div>\n'
            for edu in data.get('education', []):
                html += f'''                <div class="entry">
                    <div class="entry-title">{edu.get('degree', '')}</div>
                    <div class="entry-company">{edu.get('institution', '')}</div>
                    <div style="font-size: 9pt; color: #666;">{edu.get('date', '')}</div>
                </div>
'''
            html += '            </div>\n'
        
        # Skills
        skills = data.get('skills', {})
        if skills:
            html += '            <div class="section">\n                <div class="section-title">Core Competencies</div>\n                <ul style="font-size: 10pt;">\n'
            for key in ['technical_skills', 'tools', 'soft_skills']:
                vals = skills.get(key, [])
                if isinstance(vals, list):
                    for v in vals[:5]:
                        html += f'                    <li>{v}</li>\n'
            html += '                </ul>\n            </div>\n'
        
        html += '        </div>\n'
        
        html += '''    </div>
</body>
</html>'''
        return html


# Singleton instance
resume_service = ResumeService()
