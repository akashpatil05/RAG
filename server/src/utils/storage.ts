import db from './db';

// Persist resume text into the `resumes` table for a specific user
export async function saveActiveResumeForUser(tenantId: string | null, userId: string | null, text: string, fileName?: string) {
  if (!userId || !tenantId) return;
  try {
    const now = new Date().toISOString();
    // Upsert: find existing resume for user
    const existing = await db.query('SELECT id FROM resumes WHERE user_id = $1 AND tenant_id = $2', [userId, tenantId]);
    if (existing.rows.length > 0) {
      await db.query(
        'UPDATE resumes SET content = $1, file_name = $2, updated_at = $3 WHERE id = $4',
        [text, fileName || null, now, existing.rows[0].id]
      );
    } else {
      const id = Math.random().toString(36).substr(2, 9);
      await db.query(
        'INSERT INTO resumes (id, user_id, tenant_id, file_name, content, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [id, userId, tenantId, fileName || null, text, now, now]
      );
    }
    console.log('[Aura Storage] Persisted resume text for user', userId);
  } catch (e) {
    console.error('[Aura Storage] Failed to persist resume to DB', e);
  }
}

// Persist analysis JSON into the resumes table for a user
export async function saveActiveAnalysisForUser(tenantId: string | null, userId: string | null, analysis: any) {
  if (!userId || !tenantId) return;
  try {
    const now = new Date().toISOString();
    
    // 1. Update the main resumes table (still storing suggestions/misc in json_extract)
    const existing = await db.query('SELECT id FROM resumes WHERE user_id = $1 AND tenant_id = $2', [userId, tenantId]);
    const jsonStr = JSON.stringify(analysis);
    if (existing.rows.length > 0) {
      await db.query(
        'UPDATE resumes SET json_extract = $1, ats_score = $2, updated_at = $3 WHERE id = $4',
        [jsonStr, analysis.atsScore || null, now, existing.rows[0].id]
      );
    } else {
      const id = Math.random().toString(36).substr(2, 9);
      await db.query(
        'INSERT INTO resumes (id, user_id, tenant_id, json_extract, ats_score, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [id, userId, tenantId, jsonStr, analysis.atsScore || null, now, now]
      );
    }

    // 2. Insert into performance_metrics (history)
    const metricId = Math.random().toString(36).substr(2, 9);
    await db.query(
      'INSERT INTO performance_metrics (id, user_id, tenant_id, ats_score, readability, keywords, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [metricId, userId, tenantId, analysis.atsScore || null, analysis.readability || null, analysis.keywords || null, now]
    );

    // 3. Clear old skills and insert new ones
    await db.query('DELETE FROM user_skills WHERE user_id = $1 AND tenant_id = $2', [userId, tenantId]);
    if (analysis.skills) {
      const allSkills: { name: string, category: string }[] = [];
      (analysis.skills.languages || []).forEach((name: string) => allSkills.push({ name, category: 'language' }));
      (analysis.skills.frameworks || []).forEach((name: string) => allSkills.push({ name, category: 'framework' }));
      (analysis.skills.tools || []).forEach((name: string) => allSkills.push({ name, category: 'tool' }));

      for (const skill of allSkills) {
        const sid = Math.random().toString(36).substr(2, 9);
        await db.query(
          'INSERT INTO user_skills (id, user_id, tenant_id, name, category, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
          [sid, userId, tenantId, skill.name, skill.category, now]
        );
      }
    }

    // 4. Clear old projects and insert new ones
    await db.query('DELETE FROM user_projects WHERE user_id = $1 AND tenant_id = $2', [userId, tenantId]);
    if (analysis.projects && Array.isArray(analysis.projects)) {
      for (const proj of analysis.projects) {
        const pid = Math.random().toString(36).substr(2, 9);
        await db.query(
          'INSERT INTO user_projects (id, user_id, tenant_id, title, description, tech_stack, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          [pid, userId, tenantId, proj.title, proj.desc, JSON.stringify(proj.tech || []), now]
        );
      }
    }

    console.log('[Aura Storage] Persisted analysis to relational tables for user', userId);
  } catch (e) {
    console.error('[Aura Storage] Failed to persist analysis to DB', e);
  }
}

// Retrieve the active analysis for a specific user
export async function getActiveAnalysisForUser(tenantId: string | null, userId: string | null) {
  if (!userId || !tenantId) return null;
  try {
    const res = await db.query('SELECT json_extract, ats_score, file_name FROM resumes WHERE user_id = $1 AND tenant_id = $2', [userId, tenantId]);
    const row = res.rows[0];
    if (!row) return null;
    
    // We start with the base json_extract which has suggestions and missingSkills
    let parsed = row.json_extract ? JSON.parse(row.json_extract) : {};
    
    parsed.atsScore = parsed.atsScore || row.ats_score;
    parsed.fileName = parsed.fileName || row.file_name;

    // Overlay relational data
    const skillsRes = await db.query('SELECT name, category FROM user_skills WHERE user_id = $1 AND tenant_id = $2', [userId, tenantId]);
    const projectsRes = await db.query('SELECT title, description, tech_stack FROM user_projects WHERE user_id = $1 AND tenant_id = $2', [userId, tenantId]);
    
    const skills = { languages: [] as string[], frameworks: [] as string[], tools: [] as string[] };
    for (const s of skillsRes.rows) {
      if (s.category === 'language') skills.languages.push(s.name);
      else if (s.category === 'framework') skills.frameworks.push(s.name);
      else if (s.category === 'tool') skills.tools.push(s.name);
    }
    
    const projects = projectsRes.rows.map(p => ({
      title: p.title,
      desc: p.description,
      tech: p.tech_stack ? JSON.parse(p.tech_stack) : []
    }));

    // Overwrite the JSON payload with fresh relational data
    parsed.skills = skills;
    parsed.projects = projects;

    return parsed;
  } catch (e) {
    console.error('[Aura Storage] Failed to read analysis from DB', e);
  }
  return null;
}

export async function getActiveResumeForUser(tenantId: string | null, userId: string | null) {
  if (!userId || !tenantId) return '';
  try {
    const res = await db.query('SELECT content FROM resumes WHERE user_id = $1 AND tenant_id = $2', [userId, tenantId]);
    const row = res.rows[0];
    return row?.content || '';
  } catch (e) {
    console.error('[Aura Storage] Failed to read resume from DB', e);
    return '';
  }
}

// Backwards-compatible exports (no-op) for non-user-scoped usage
export const saveActiveResume = async (text: string) => saveActiveResumeForUser(null, null, text);
export const saveActiveAnalysis = async (analysis: any) => saveActiveAnalysisForUser(null, null, analysis);
export const getActiveAnalysis = async () => null;
export const getActiveResume = async () => '';
