'use strict';

const crypto = require('crypto');
const { Pool } = require('pg');

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
function toISTDate(dateObj = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(dateObj);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, expectedHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashToken(rawToken) {
  const secret = process.env.SESSION_SECRET || 'dev-fallback-secret';
  return crypto.createHmac('sha256', secret).update(rawToken).digest('hex');
}

/* ─────────────────────────────────────────────
   SEED DATA
───────────────────────────────────────────── */
const DEFAULT_VENUES = [
  { id: 'venue-auditorium', name: 'Main Auditorium', block: 'Block A · Ground Floor', capacity: 500, facilities: '4K Laser Projection, Dolby Audio, Live Stream Rig, AC', status: 'Available' },
  { id: 'venue-innovation-labs', name: 'Innovation Labs A & B', block: 'Innovation Block · Ground & 1st Floor', capacity: 180, facilities: 'High-speed Wi-Fi 6, 180 Workstations, Power Strips, Breakout Pods', status: 'Available' },
  { id: 'venue-seminar-hall', name: 'Central Seminar Hall', block: 'Academic Block B · 2nd Floor', capacity: 220, facilities: 'Smart Podium, Dual Displays, Conferencing Mic Array', status: 'Available' },
  { id: 'venue-coding-arena', name: 'Coding Arena (Lab 3)', block: 'CS Department · 2nd Floor', capacity: 120, facilities: '120 Linux/Windows Workstations, Gigabit LAN, Whiteboard Wall', status: 'Available' },
  { id: 'venue-amphitheatre', name: 'Open Air Amphitheatre', block: 'Central Campus Lawn', capacity: 800, facilities: 'Concert Stage, Truss Lighting, Acoustic Rig, Expo Stalls', status: 'Available' }
];

const DEFAULT_EVENTS = [
  { id: 'aws-community-day-2026', title: 'AWS Student Builder Community Day', category: 'Technical', organizer: 'AWS Cloud Club · Rungta', event_date: '2026-12-28', display_date: 'December 28, 2026', event_time: '8:30 AM – 6:00 PM', venue: 'Main Auditorium', capacity: 500, status: 'open', featured: true, badge: 'Flagship Event', summary: 'Full-day campus cloud summit with hands-on AWS workshops, Amazon Bedrock labs, 90-minute build sprint, and demo night.', tracks: ['Generative AI & Amazon Bedrock','Serverless on AWS','Cloud Architecture Fundamentals','DevOps & CI/CD','Security in the Cloud','Open Source & Community'], image: 'https://kimi-web-img.moonshot.cn/img/rungta.ac.in/9d49594c1346046ca263a2e79669f2469e4b8e9e.webp' },
  { id: 'rungta-hackfest-2026', title: 'Rungta CodeSprint 24H Hackathon', category: 'Hackathon', organizer: 'ACM & Coding Club', event_date: '2027-01-16', display_date: 'January 16–17, 2027', event_time: '9:00 AM (24 Hours)', venue: 'Innovation Labs A & B', capacity: 180, status: 'open', featured: true, badge: 'Prize Pool ₹1L', summary: 'Inter-college 24-hour product engineering hackathon. Build, ship, and pitch working prototypes to industry mentors.', tracks: ['FinTech & Web3','HealthTech & AI','Smart Campus Automation','Open Innovation'], image: 'assets/gallery/hackathon-campus.webp' },
  { id: 'genai-rag-bootcamp', title: 'Hands-on GenAI & RAG Bootcamp', category: 'Workshop', organizer: 'Dept. of CSE (AI & ML)', event_date: '2027-01-24', display_date: 'January 24, 2027', event_time: '10:00 AM – 4:00 PM', venue: 'Coding Arena (Lab 3)', capacity: 120, status: 'filling', featured: false, badge: 'Lab Intensive', summary: 'Practical workshop covering embeddings, vector search, LangChain, and deploying retrieval-augmented chatbots on AWS.', tracks: ['LLM Foundations & Prompting','Vector DB & RAG Deployment'], image: 'https://kimi-web-img.moonshot.cn/img/rungta.ac.in/f94e5476be31c5ac5b9f9a711703a751cdd01599.webp' },
  { id: 'cyber-ctf-championship', title: 'Chhattisgarh CyberShield CTF', category: 'Hackathon', organizer: 'CyberSec Society · Rungta', event_date: '2027-02-06', display_date: 'February 6, 2027', event_time: '10:00 AM – 5:00 PM', venue: 'Central Seminar Hall', capacity: 200, status: 'open', featured: false, badge: 'Jeopardy CTF', summary: 'Campus capture-the-flag competition testing web security, cloud IAM misconfigurations, forensics, and reverse engineering.', tracks: ['Web & Cloud Exploitation','Network Forensics','Cryptography & OSINT'], image: 'assets/gallery/hackathon-rungta.webp' },
  { id: 'cloud-careers-seminar', title: 'Industry Careers & Placement Summit', category: 'Seminar', organizer: 'Training & Placement Cell', event_date: '2027-02-14', display_date: 'February 14, 2027', event_time: '11:00 AM – 2:30 PM', venue: 'Central Seminar Hall', capacity: 220, status: 'open', featured: false, badge: 'Placement Prep', summary: 'Resume reviews, cloud certification roadmaps, and mock system-design interviews with Rungta alumni and tech leads.', tracks: ['Cloud & DevOps Career Track','SDE & System Design Track'], image: 'assets/gallery/techfest-3.webp' },
  { id: 'vyom-cultural-expo', title: 'VYOM Annual Tech & Cultural Expo', category: 'Cultural', organizer: 'Student Cultural Council', event_date: '2027-03-07', display_date: 'March 7, 2027', event_time: '4:00 PM – 9:30 PM', venue: 'Open Air Amphitheatre', capacity: 800, status: 'upcoming', featured: true, badge: 'Campus Fest', summary: 'Rungta University\'s flagship evening celebrating student innovation stalls, robotics demos, startup pitches, and live music.', tracks: ['Robotics & Hardware Expo','Startup Demo Pitch','Cultural Night & Bands'], image: 'assets/gallery/vyom-main.webp' },
  { id: 'kiro-quest-2026', title: 'Kiro Quest: Spec-Driven Build Challenge', category: 'Technical', organizer: 'AWS Cloud Club & DevSoc', event_date: '2027-01-09', display_date: 'January 9, 2027', event_time: '10:00 AM – 4:00 PM', venue: 'Innovation Labs A & B', capacity: 160, status: 'open', featured: true, badge: 'Build Quest', summary: 'Solve real campus problem statements using spec-driven engineering, agentic workflows, and rapid full-stack delivery.', tracks: ['Spec-Driven Architecture','Agentic Workflows','Rapid Full-Stack Build'], image: 'assets/gallery/techfest-2.webp' },
  { id: 'campus-treasure-hunt-2026', title: 'Rungta Campus Treasure Hunt', category: 'Campus', organizer: 'Student Activity Council', event_date: '2027-01-30', display_date: 'January 30, 2027', event_time: '2:00 PM – 5:30 PM', venue: 'Open Air Amphitheatre', capacity: 300, status: 'open', featured: true, badge: 'Team Quest', summary: 'Decode campus ciphers, follow QR checkpoints across blocks, solve technical riddles, and race to the final vault.', tracks: ['Cipher Trail','QR Relay Challenge','Campus Sprint'], image: 'assets/gallery/techfest-1.webp' },
  { id: 'robo-arena-2026', title: 'RoboWar & Autonomous Line Follower', category: 'Competition', organizer: 'Robotics & Mechatronics Club', event_date: '2027-02-21', display_date: 'February 21, 2027', event_time: '10:00 AM – 5:00 PM', venue: 'Open Air Amphitheatre', capacity: 240, status: 'open', featured: false, badge: 'Robotics', summary: 'Hardware showdown featuring high-speed autonomous line-following bots and custom radio-controlled combat arenas.', tracks: ['Autonomous Line Follower','RC Combat Arena'], image: 'assets/gallery/techfest-4.webp' },
  { id: 'pixelcraft-design-jam', title: 'PixelCraft UI & Product Design Jam', category: 'Workshop', organizer: 'Design & Media Guild', event_date: '2027-02-28', display_date: 'February 28, 2027', event_time: '11:00 AM – 4:00 PM', venue: 'Central Seminar Hall', capacity: 120, status: 'open', featured: false, badge: 'Design Sprint', summary: 'Hands-on product design sprint covering typography, component systems, accessibility, and interactive Figma prototypes.', tracks: ['Design Systems','Interactive Prototyping'], image: 'assets/gallery/techfest-5.webp' }
];

const DEFAULT_SPEAKERS = [
  { id: 'spk-1', name: 'Rahul Sharma', role: 'Solutions Architect', org: 'Amazon Web Services', event_id: 'aws-community-day-2026', is_keynote: true, bio: 'Leads cloud architecture strategy across India with 8+ years in distributed systems, serverless, and AI infrastructure.', tags: ['Future of Cloud','Serverless','AI Infra'], image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face' },
  { id: 'spk-2', name: 'Priya Patel', role: 'Cloud Developer Advocate', org: 'AWS India', event_id: 'aws-community-day-2026', is_keynote: false, bio: 'Leads AWS Student Programs across 50+ universities, focusing on serverless APIs and student developer tooling.', tags: ['Lambda','API Gateway'], image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=face' },
  { id: 'spk-3', name: 'Amit Verma', role: 'Student Builder Lead', org: 'AWS SBG Rungta', event_id: 'aws-community-day-2026', is_keynote: false, bio: 'Founder of AWS SBG at Rungta University. Organized 20+ cloud workshops and mentored 500+ student builders.', tags: ['Community','Leadership'], image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face' },
  { id: 'spk-4', name: 'Sneha Gupta', role: 'ML Specialist', org: 'AWS AI/ML Team', event_id: 'genai-rag-bootcamp', is_keynote: false, bio: 'Specializes in Amazon Bedrock, SageMaker, and production RAG pipelines for NLP and computer vision workloads.', tags: ['Bedrock','SageMaker','GenAI'], image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face' },
  { id: 'spk-5', name: 'Vikram Rao', role: 'Senior DevOps Engineer', org: 'AWS Partner Network', event_id: 'rungta-hackfest-2026', is_keynote: false, bio: 'Expert in CI/CD pipelines, infrastructure as code, and container orchestration with ECS, EKS, and Terraform.', tags: ['DevOps','EKS','Terraform'], image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face' },
  { id: 'spk-6', name: 'Ananya Reddy', role: 'Security Specialist', org: 'AWS Security Team', event_id: 'cyber-ctf-championship', is_keynote: false, bio: 'Cloud security architect focusing on IAM least privilege, KMS encryption, and automated threat detection.', tags: ['Security','IAM','Compliance'], image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face' },
  { id: 'spk-7', name: 'Dr. Meera Joshi', role: 'Faculty Event Dean, CS Dept', org: 'Rungta University', event_id: 'cloud-careers-seminar', is_keynote: false, bio: 'Faculty coordinator for campus tech clubs and industry-integrated engineering programs at Rungta University.', tags: ['Faculty Lead','Education'], image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop&crop=face' },
  { id: 'spk-8', name: 'Devansh Patil', role: 'Campus Event Lead', org: 'Rungta Student Council', event_id: 'vyom-cultural-expo', is_keynote: false, bio: 'Coordinates campus-wide hackathons, AWS Cloud Club meetups, and the annual VYOM Tech & Cultural Expo.', tags: ['Organizer','Campus Lead'], image: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop&crop=face' }
];

const DEFAULT_SCHEDULE = [
  { id: 'sch-1',  event_id: 'aws-community-day-2026', track_type: 'main',     slot_time: '08:30 AM', title: 'Check-in & Breakfast',               speaker: 'Badge pickup, campus map, coffee at Innovation Labs atrium', tag: 'General' },
  { id: 'sch-2',  event_id: 'aws-community-day-2026', track_type: 'main',     slot_time: '09:30 AM', title: 'Opening Keynote: Future of Cloud',      speaker: 'Rahul Sharma — Solutions Architect, AWS', tag: 'Keynote' },
  { id: 'sch-3',  event_id: 'aws-community-day-2026', track_type: 'main',     slot_time: '10:15 AM', title: 'Track Sessions I',                      speaker: 'Generative AI, Serverless, and Security in the Cloud', tag: 'Technical' },
  { id: 'sch-4',  event_id: 'aws-community-day-2026', track_type: 'main',     slot_time: '11:45 AM', title: 'Track Sessions II',                     speaker: 'Cloud Architecture, DevOps & CI/CD, and Open Source', tag: 'Technical' },
  { id: 'sch-5',  event_id: 'aws-community-day-2026', track_type: 'main',     slot_time: '01:00 PM', title: 'Lunch & Community Expo',                speaker: 'Meet campus clubs and browse student project tables', tag: 'Break' },
  { id: 'sch-6',  event_id: 'aws-community-day-2026', track_type: 'main',     slot_time: '02:00 PM', title: 'Build Sprint',                          speaker: '90 minutes, teams of three, shipping one feature end-to-end', tag: 'Competition' },
  { id: 'sch-7',  event_id: 'aws-community-day-2026', track_type: 'main',     slot_time: '03:30 PM', title: 'Lightning Talks',                       speaker: 'Seven-minute live student project demos', tag: 'Community' },
  { id: 'sch-8',  event_id: 'aws-community-day-2026', track_type: 'main',     slot_time: '04:15 PM', title: 'Panel: Careers in Cloud',               speaker: 'Alumni & Community Builders on portfolios and interviews', tag: 'Panel' },
  { id: 'sch-9',  event_id: 'aws-community-day-2026', track_type: 'main',     slot_time: '05:00 PM', title: 'Demo Night & Swag Distribution',        speaker: 'Sprint teams demo live — certificates & swag handed out', tag: 'Closing' },
  { id: 'sch-10', event_id: 'aws-community-day-2026', track_type: 'workshop', slot_time: '10:30 AM', title: 'AWS Account Setup & IAM Basics',        speaker: 'Hands-on beginner lab — Innovation Lab A', tag: 'Beginner' },
  { id: 'sch-11', event_id: 'aws-community-day-2026', track_type: 'workshop', slot_time: '12:00 PM', title: 'Deploy Your First EC2 Instance',        speaker: 'Priya Patel — Cloud Developer Advocate, AWS India', tag: 'Beginner' },
  { id: 'sch-12', event_id: 'aws-community-day-2026', track_type: 'workshop', slot_time: '02:00 PM', title: 'S3 & CloudFront Static Hosting',        speaker: 'Build and deploy a CDN-backed student portfolio', tag: 'Intermediate' },
  { id: 'sch-13', event_id: 'aws-community-day-2026', track_type: 'workshop', slot_time: '03:30 PM', title: 'DynamoDB & API Gateway Deep Dive',      speaker: 'Vikram Rao — Full-stack serverless from scratch', tag: 'Advanced' },
  { id: 'sch-14', event_id: 'rungta-hackfest-2026',   track_type: 'main',     slot_time: '09:00 AM', title: 'Team Check-in & Problem Statements',    speaker: 'Innovation Labs A & B — Mentor allocation', tag: 'Kickoff' },
  { id: 'sch-15', event_id: 'rungta-hackfest-2026',   track_type: 'main',     slot_time: '11:00 AM', title: 'Hacking Begins + Architecture Review',  speaker: '24-hour sprint officially starts', tag: 'Sprint' },
  { id: 'sch-16', event_id: 'genai-rag-bootcamp',     track_type: 'workshop', slot_time: '10:00 AM', title: 'Prompting & Embeddings Lab',            speaker: 'Sneha Gupta — Coding Arena Lab 3', tag: 'Hands-On' },
  { id: 'sch-17', event_id: 'kiro-quest-2026',        track_type: 'main',     slot_time: '10:00 AM', title: 'Quest Briefing & Spec Design',          speaker: 'AWS Cloud Club & DevSoc — Innovation Labs', tag: 'Briefing' },
  { id: 'sch-18', event_id: 'kiro-quest-2026',        track_type: 'workshop', slot_time: '12:00 PM', title: 'Rapid Build & Live Judging',            speaker: 'Ship working prototypes from specs in 3 hours', tag: 'Build' },
  { id: 'sch-19', event_id: 'campus-treasure-hunt-2026', track_type: 'main',  slot_time: '02:00 PM', title: 'Team Registration & Clue Pack Distribution', speaker: 'Open Air Amphitheatre — Squads of 2–4', tag: 'Kickoff' },
  { id: 'sch-20', event_id: 'campus-treasure-hunt-2026', track_type: 'main',  slot_time: '04:45 PM', title: 'Final Vault Unlock & Prize Ceremony',   speaker: 'Central Lawn Stage', tag: 'Finale' }
];

const DEFAULT_ANNOUNCEMENT = {
  enabled: true, badge: 'CAMPUS NOTICE',
  text: 'Registrations are open for AWS Community Day, Kiro Quest, and Campus Treasure Hunt.',
  linkText: 'Register →', linkUrl: 'register.html'
};

/* ─────────────────────────────────────────────
   DATABASE FACTORY
───────────────────────────────────────────── */
function createDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL environment variable is not set.');

  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
  });

  /* ── thin query helpers ── */
  async function query(sql, params = []) {
    const client = await pool.connect();
    try {
      return await client.query(sql, params);
    } finally {
      client.release();
    }
  }
  async function one(sql, params = []) {
    const { rows } = await query(sql, params);
    return rows[0] || null;
  }
  async function all(sql, params = []) {
    const { rows } = await query(sql, params);
    return rows;
  }
  async function run(sql, params = []) {
    await query(sql, params);
  }

  /* ── schema ── */
  async function initSchema() {
    await run(`
      CREATE TABLE IF NOT EXISTS venues (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        block TEXT NOT NULL,
        capacity INTEGER NOT NULL,
        facilities TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Available'
      );

      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        organizer TEXT NOT NULL,
        event_date TEXT NOT NULL,
        display_date TEXT NOT NULL,
        event_time TEXT NOT NULL,
        venue TEXT NOT NULL,
        capacity INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'open',
        featured BOOLEAN NOT NULL DEFAULT FALSE,
        badge TEXT NOT NULL DEFAULT '',
        summary TEXT NOT NULL DEFAULT '',
        tracks_json JSONB NOT NULL DEFAULT '[]',
        image TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS registrations (
        id TEXT PRIMARY KEY,
        event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        event_title TEXT NOT NULL,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        roll_no TEXT NOT NULL,
        department TEXT NOT NULL,
        college TEXT NOT NULL,
        year_of_study TEXT NOT NULL,
        track TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'confirmed',
        registered_date TEXT NOT NULL,
        registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        checked_in_at TIMESTAMPTZ
      );

      CREATE UNIQUE INDEX IF NOT EXISTS idx_reg_unique_event_email
        ON registrations (event_id, LOWER(email))
        WHERE status != 'cancelled';

      CREATE INDEX IF NOT EXISTS idx_reg_date   ON registrations (registered_date);
      CREATE INDEX IF NOT EXISTS idx_reg_status ON registrations (status);
      CREATE INDEX IF NOT EXISTS idx_reg_created ON registrations (registered_at);

      CREATE TABLE IF NOT EXISTS speakers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        org TEXT NOT NULL,
        event_id TEXT NOT NULL,
        is_keynote BOOLEAN NOT NULL DEFAULT FALSE,
        bio TEXT NOT NULL DEFAULT '',
        tags_json JSONB NOT NULL DEFAULT '[]',
        image TEXT NOT NULL DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS schedule_slots (
        id TEXT PRIMARY KEY,
        event_id TEXT NOT NULL,
        track_type TEXT NOT NULL,
        slot_time TEXT NOT NULL,
        title TEXT NOT NULL,
        speaker TEXT NOT NULL,
        tag TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS admin_sessions (
        token_hash TEXT PRIMARY KEY,
        admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
        role TEXT NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value_json JSONB NOT NULL
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        actor TEXT NOT NULL,
        action TEXT NOT NULL,
        details TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS email_logs (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
        recipient_email TEXT NOT NULL,
        subject TEXT NOT NULL,
        html_body TEXT NOT NULL,
        delivery_status TEXT NOT NULL,
        delivery_channel TEXT NOT NULL,
        provider_message TEXT NOT NULL DEFAULT '',
        sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
  }

  /* ── seed ── */
  async function seedIfEmpty() {
    const { rows: [vc] } = await query('SELECT COUNT(*) AS c FROM venues');
    if (parseInt(vc.c, 10) === 0) {
      for (const v of DEFAULT_VENUES) {
        await run(
          'INSERT INTO venues (id,name,block,capacity,facilities,status) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING',
          [v.id, v.name, v.block, v.capacity, v.facilities, v.status]
        );
      }
    }

    const { rows: [ec] } = await query('SELECT COUNT(*) AS c FROM events');
    if (parseInt(ec.c, 10) === 0) {
      for (const ev of DEFAULT_EVENTS) {
        await run(
          `INSERT INTO events (id,title,category,organizer,event_date,display_date,event_time,venue,capacity,status,featured,badge,summary,tracks_json,image,created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,NOW()) ON CONFLICT DO NOTHING`,
          [ev.id, ev.title, ev.category, ev.organizer, ev.event_date, ev.display_date, ev.event_time,
           ev.venue, ev.capacity, ev.status, ev.featured, ev.badge, ev.summary,
           JSON.stringify(ev.tracks), ev.image]
        );
      }
    }

    const { rows: [sc] } = await query('SELECT COUNT(*) AS c FROM speakers');
    if (parseInt(sc.c, 10) === 0) {
      for (const s of DEFAULT_SPEAKERS) {
        await run(
          'INSERT INTO speakers (id,name,role,org,event_id,is_keynote,bio,tags_json,image) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT DO NOTHING',
          [s.id, s.name, s.role, s.org, s.event_id, s.is_keynote, s.bio, JSON.stringify(s.tags), s.image]
        );
      }
    }

    const { rows: [slc] } = await query('SELECT COUNT(*) AS c FROM schedule_slots');
    if (parseInt(slc.c, 10) === 0) {
      for (const sl of DEFAULT_SCHEDULE) {
        await run(
          'INSERT INTO schedule_slots (id,event_id,track_type,slot_time,title,speaker,tag) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING',
          [sl.id, sl.event_id, sl.track_type, sl.slot_time, sl.title, sl.speaker, sl.tag]
        );
      }
    }

    const annRow = await one("SELECT value_json FROM site_settings WHERE key = 'announcement'");
    if (!annRow) {
      await run("INSERT INTO site_settings (key,value_json) VALUES ('announcement',$1) ON CONFLICT DO NOTHING", [JSON.stringify(DEFAULT_ANNOUNCEMENT)]);
    }

    /* bootstrap admin accounts */
    const { rows: [ac] } = await query('SELECT COUNT(*) AS c FROM admins');
    if (parseInt(ac.c, 10) === 0) {
      const adminEmail = (process.env.ADMIN_EMAIL || 'admin@rungta.ac.in').trim().toLowerCase();
      const adminPass  = process.env.ADMIN_PASSWORD || 'Rungta@EventAdmin#2026';
      const adminName  = process.env.ADMIN_NAME || 'Rungta Event Administrator';
      await run(
        'INSERT INTO admins (email,name,role,password_hash) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING',
        [adminEmail, adminName, 'super_admin', hashPassword(adminPass)]
      );
      if (process.env.COORDINATOR_EMAIL && process.env.COORDINATOR_PASSWORD) {
        await run(
          'INSERT INTO admins (email,name,role,password_hash) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING',
          [
            process.env.COORDINATOR_EMAIL.trim().toLowerCase(),
            process.env.COORDINATOR_NAME || 'Campus Desk Coordinator',
            'coordinator',
            hashPassword(process.env.COORDINATOR_PASSWORD)
          ]
        );
      }
    }
  }

  /* ── mappers ── */
  async function mapEvent(row) {
    if (!row) return null;
    const { rows: [rc] } = await query(
      "SELECT COUNT(*) AS c FROM registrations WHERE event_id = $1 AND status != 'cancelled'", [row.id]
    );
    const regCount = parseInt(rc.c, 10);
    return {
      id: row.id, title: row.title, category: row.category, organizer: row.organizer,
      date: row.event_date, displayDate: row.display_date, time: row.event_time,
      venue: row.venue, capacity: row.capacity, registeredCount: regCount,
      remainingSeats: Math.max(0, row.capacity - regCount),
      status: row.status, featured: Boolean(row.featured), badge: row.badge,
      summary: row.summary,
      tracks: Array.isArray(row.tracks_json) ? row.tracks_json : JSON.parse(row.tracks_json || '[]'),
      image: row.image, createdAt: row.created_at
    };
  }

  function mapRegistration(row) {
    if (!row) return null;
    return {
      id: row.id, eventId: row.event_id, eventTitle: row.event_title,
      fullName: row.full_name, email: row.email, phone: row.phone,
      rollNo: row.roll_no, department: row.department, college: row.college,
      yearOfStudy: row.year_of_study, track: row.track, notes: row.notes,
      status: row.status, registeredDate: row.registered_date,
      registeredAt: row.registered_at, checkedInAt: row.checked_in_at
    };
  }

  /* ── audit ── */
  async function addAudit(actor, action, details = '') {
    await run('INSERT INTO audit_logs (actor,action,details) VALUES ($1,$2,$3)', [actor || 'System', action, details]);
  }

  /* ─────────────────────────────────────────────
     PUBLIC API
  ───────────────────────────────────────────── */

  async function getPublicCatalog() {
    const eventRows = await all('SELECT * FROM events ORDER BY featured DESC, event_date ASC');
    const events = await Promise.all(eventRows.map(mapEvent));

    const speakerRows = await all('SELECT * FROM speakers');
    const speakers = speakerRows.map(s => ({
      id: s.id, name: s.name, role: s.role, org: s.org,
      eventId: s.event_id, isKeynote: Boolean(s.is_keynote), bio: s.bio,
      tags: Array.isArray(s.tags_json) ? s.tags_json : JSON.parse(s.tags_json || '[]'),
      image: s.image
    }));

    const venues  = await all('SELECT * FROM venues');
    const slotRows = await all('SELECT * FROM schedule_slots');
    const schedule = slotRows.map(s => ({
      id: s.id, eventId: s.event_id, trackType: s.track_type,
      time: s.slot_time, title: s.title, speaker: s.speaker, tag: s.tag
    }));

    const annRow = await one("SELECT value_json FROM site_settings WHERE key = 'announcement'");
    const announcement = annRow
      ? (typeof annRow.value_json === 'object' ? annRow.value_json : JSON.parse(annRow.value_json))
      : DEFAULT_ANNOUNCEMENT;

    const { rows: [arc] } = await query("SELECT COUNT(*) AS c FROM registrations WHERE status != 'cancelled'");
    const activeRegs = parseInt(arc.c, 10);
    const totalCapacity = events.reduce((s, e) => s + e.capacity, 0);
    const openEvents = events.filter(e => e.status === 'open' || e.status === 'filling').length;

    return {
      events, speakers, venues, schedule, announcement,
      stats: {
        totalEvents: events.length, openEvents,
        totalRegistrations: activeRegs, totalCapacity,
        totalSpeakers: speakers.length, totalVenues: venues.length
      }
    };
  }

  async function createRegistration(input) {
    const evRow = await one('SELECT * FROM events WHERE id = $1', [input.eventId]);
    if (!evRow) { const e = new Error('Selected campus event was not found.'); e.statusCode = 404; throw e; }
    if (evRow.status === 'closed' || evRow.status === 'completed') {
      const e = new Error('Registrations are closed for this event.'); e.statusCode = 400; throw e;
    }
    const dup = await one(
      "SELECT id FROM registrations WHERE event_id = $1 AND LOWER(email) = LOWER($2) AND status != 'cancelled'",
      [input.eventId, input.email]
    );
    if (dup) {
      const e = new Error(`This email is already registered for "${evRow.title}" (Registration ID: ${dup.id}).`);
      e.statusCode = 409; throw e;
    }

    const { rows: [cc] } = await query(
      "SELECT COUNT(*) AS c FROM registrations WHERE event_id = $1 AND status != 'cancelled'", [input.eventId]
    );
    const activeCount = parseInt(cc.c, 10);
    const status = activeCount >= evRow.capacity ? 'waitlisted' : 'confirmed';

    const now = new Date();
    const registeredAt   = now.toISOString();
    const registeredDate = toISTDate(now);
    const regId = 'RU-2026-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const checkedInAt = status === 'checked-in' ? registeredAt : null;

    await run(
      `INSERT INTO registrations
         (id,event_id,event_title,full_name,email,phone,roll_no,department,college,year_of_study,track,notes,status,registered_date,registered_at,checked_in_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
      [regId, evRow.id, evRow.title, input.fullName, input.email.toLowerCase(),
       input.phone || '', input.rollNo, input.department, input.college,
       input.yearOfStudy, input.track, input.notes || '', status,
       registeredDate, registeredAt, checkedInAt]
    );

    await addAudit(input.actor || 'Public Portal', 'New Registration', `${regId} · ${input.fullName} → ${evRow.title}`);
    return mapRegistration(await one('SELECT * FROM registrations WHERE id = $1', [regId]));
  }

  async function verifyRegistration(queryStr) {
    const q = String(queryStr || '').trim();
    if (!q) return [];
    const rows = await all(
      'SELECT * FROM registrations WHERE UPPER(id) = UPPER($1) OR LOWER(email) = LOWER($1) ORDER BY registered_at DESC',
      [q]
    );
    return rows.map(mapRegistration);
  }

  async function authenticateAdmin(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const admin = await one('SELECT * FROM admins WHERE LOWER(email) = $1', [cleanEmail]);
    if (!admin || !verifyPassword(String(password || ''), admin.password_hash)) return null;

    await run('DELETE FROM admin_sessions WHERE expires_at <= NOW()');

    const rawToken  = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();

    await run(
      'INSERT INTO admin_sessions (token_hash,admin_id,role,expires_at) VALUES ($1,$2,$3,$4)',
      [tokenHash, admin.id, admin.role, expiresAt]
    );
    await addAudit(admin.email, 'Admin Login', `Role: ${admin.role}`);

    return {
      rawToken, expiresAt,
      admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role }
    };
  }

  async function getSessionAdmin(rawToken) {
    if (!rawToken) return null;
    const tokenHash = hashToken(rawToken);
    const row = await one(
      `SELECT s.expires_at, a.id, a.email, a.name, a.role
       FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
       WHERE s.token_hash = $1`, [tokenHash]
    );
    if (!row) return null;
    if (new Date(row.expires_at).getTime() <= Date.now()) {
      await run('DELETE FROM admin_sessions WHERE token_hash = $1', [tokenHash]);
      return null;
    }
    return { id: row.id, email: row.email, name: row.name, role: row.role, expiresAt: row.expires_at };
  }

  async function revokeSession(rawToken) {
    if (!rawToken) return;
    const tokenHash = hashToken(rawToken);
    const session = await getSessionAdmin(rawToken);
    await run('DELETE FROM admin_sessions WHERE token_hash = $1', [tokenHash]);
    if (session) await addAudit(session.email, 'Admin Logout', 'Session terminated');
  }

  async function getAdminOverview() {
    const todayStr     = toISTDate(new Date());
    const weekAgoStr   = toISTDate(new Date(Date.now() - 6 * 86400000));
    const monthPrefix  = todayStr.slice(0, 7);

    const [tot, tod, wk, mo, pend, ci, conf] = await Promise.all([
      one('SELECT COUNT(*) AS c FROM registrations'),
      one('SELECT COUNT(*) AS c FROM registrations WHERE registered_date = $1', [todayStr]),
      one('SELECT COUNT(*) AS c FROM registrations WHERE registered_date >= $1', [weekAgoStr]),
      one("SELECT COUNT(*) AS c FROM registrations WHERE LEFT(registered_date,7) = $1", [monthPrefix]),
      one("SELECT COUNT(*) AS c FROM registrations WHERE status IN ('pending','waitlisted')"),
      one("SELECT COUNT(*) AS c FROM registrations WHERE status = 'checked-in'"),
      one("SELECT COUNT(*) AS c FROM registrations WHERE status = 'confirmed'")
    ]);

    const latestRow  = await one('SELECT * FROM registrations ORDER BY registered_at DESC LIMIT 1');
    const eventRows  = await all('SELECT * FROM events ORDER BY event_date ASC');
    const events     = await Promise.all(eventRows.map(mapEvent));
    const auditLogs  = await all('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 12');

    return {
      kpis: {
        totalRegistrations:    parseInt(tot.c, 10),
        registrationsToday:    parseInt(tod.c, 10),
        registrationsThisWeek: parseInt(wk.c,  10),
        registrationsThisMonth:parseInt(mo.c,  10),
        pendingRegistrations:  parseInt(pend.c, 10),
        checkedInCount:        parseInt(ci.c,  10),
        confirmedCount:        parseInt(conf.c, 10),
        latestRegistration: latestRow ? mapRegistration(latestRow) : null
      },
      events, auditLogs, todayDate: todayStr
    };
  }

  async function listRegistrations({ search = '', status = 'all', eventId = 'all', dateFrom = '', dateTo = '', sort = 'newest', page = 1, limit = 10 } = {}) {
    const where  = [];
    const params = [];
    let   pi     = 1;

    if (status && status !== 'all')  { where.push(`status = $${pi++}`);           params.push(status); }
    if (eventId && eventId !== 'all'){ where.push(`event_id = $${pi++}`);         params.push(eventId); }
    if (dateFrom)                    { where.push(`registered_date >= $${pi++}`); params.push(dateFrom); }
    if (dateTo)                      { where.push(`registered_date <= $${pi++}`); params.push(dateTo); }
    if (search && search.trim()) {
      const like = `%${search.trim().toLowerCase()}%`;
      where.push(`(LOWER(id) LIKE $${pi} OR LOWER(full_name) LIKE $${pi} OR LOWER(email) LIKE $${pi} OR LOWER(phone) LIKE $${pi} OR LOWER(roll_no) LIKE $${pi})`);
      pi++; params.push(like);
    }

    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const orderSql = sort === 'oldest' ? 'ORDER BY registered_at ASC' : 'ORDER BY registered_at DESC';

    const { rows: [tc] } = await query(`SELECT COUNT(*) AS c FROM registrations ${whereSql}`, params);
    const totalCount  = parseInt(tc.c, 10);
    const safeLimit   = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const totalPages  = Math.max(1, Math.ceil(totalCount / safeLimit));
    const safePage    = Math.min(totalPages, Math.max(1, parseInt(page, 10) || 1));
    const offset      = (safePage - 1) * safeLimit;

    const rows = await all(
      `SELECT * FROM registrations ${whereSql} ${orderSql} LIMIT $${pi} OFFSET $${pi + 1}`,
      [...params, safeLimit, offset]
    );
    return { items: rows.map(mapRegistration), pagination: { total: totalCount, page: safePage, limit: safeLimit, totalPages } };
  }

  async function listAllFilteredRegistrationsForExport({ search = '', status = 'all', eventId = 'all', dateFrom = '', dateTo = '', sort = 'newest' } = {}) {
    const where  = [];
    const params = [];
    let   pi     = 1;

    if (status && status !== 'all')  { where.push(`status = $${pi++}`);           params.push(status); }
    if (eventId && eventId !== 'all'){ where.push(`event_id = $${pi++}`);         params.push(eventId); }
    if (dateFrom)                    { where.push(`registered_date >= $${pi++}`); params.push(dateFrom); }
    if (dateTo)                      { where.push(`registered_date <= $${pi++}`); params.push(dateTo); }
    if (search && search.trim()) {
      const like = `%${search.trim().toLowerCase()}%`;
      where.push(`(LOWER(id) LIKE $${pi} OR LOWER(full_name) LIKE $${pi} OR LOWER(email) LIKE $${pi} OR LOWER(phone) LIKE $${pi} OR LOWER(roll_no) LIKE $${pi})`);
      pi++; params.push(like);
    }

    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const orderSql = sort === 'oldest' ? 'ORDER BY registered_at ASC' : 'ORDER BY registered_at DESC';
    const rows = await all(`SELECT * FROM registrations ${whereSql} ${orderSql}`, params);
    return rows.map(mapRegistration);
  }

  async function getRegistrationById(id) {
    const reg = mapRegistration(await one('SELECT * FROM registrations WHERE id = $1', [id]));
    if (!reg) return null;
    const emailRow = await one(
      'SELECT id,recipient_email,subject,html_body,delivery_status,delivery_channel,provider_message,sent_at FROM email_logs WHERE registration_id = $1 ORDER BY id DESC LIMIT 1', [id]
    );
    reg.emailLog = emailRow || null;
    return reg;
  }

  async function recordEmailLog({ registrationId, recipientEmail, subject, htmlBody, deliveryStatus, deliveryChannel, providerMessage = '' }) {
    await run(
      'INSERT INTO email_logs (registration_id,recipient_email,subject,html_body,delivery_status,delivery_channel,provider_message) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [registrationId, recipientEmail, subject, htmlBody, deliveryStatus, deliveryChannel, providerMessage]
    );
    return { registrationId, recipientEmail, subject, deliveryStatus, deliveryChannel, providerMessage };
  }

  async function getEmailLogByRegistrationId(registrationId) {
    return await one('SELECT * FROM email_logs WHERE registration_id = $1 ORDER BY id DESC LIMIT 1', [registrationId]);
  }

  async function updateRegistrationStatus(id, status, actor) {
    const allowed = new Set(['confirmed','pending','checked-in','waitlisted','cancelled']);
    if (!allowed.has(status)) { const e = new Error('Invalid registration status.'); e.statusCode = 400; throw e; }
    const existing = await one('SELECT * FROM registrations WHERE id = $1', [id]);
    if (!existing) return null;
    const checkedInAt = status === 'checked-in' ? new Date().toISOString() : (status === 'confirmed' ? null : existing.checked_in_at);
    await run('UPDATE registrations SET status = $1, checked_in_at = $2 WHERE id = $3', [status, checkedInAt, id]);
    await addAudit(actor || 'Admin', 'Status Update', `${id} (${existing.full_name}) → ${status}`);
    return mapRegistration(await one('SELECT * FROM registrations WHERE id = $1', [id]));
  }

  async function deleteRegistration(id, actor) {
    const existing = await one('SELECT * FROM registrations WHERE id = $1', [id]);
    if (!existing) return false;
    await run('DELETE FROM registrations WHERE id = $1', [id]);
    await addAudit(actor || 'Admin', 'Deleted Registration', `${id} (${existing.full_name})`);
    return true;
  }

  async function getAnalytics() {
    const dailyRows = await all(
      'SELECT registered_date AS date, COUNT(*) AS count FROM registrations GROUP BY registered_date ORDER BY registered_date ASC'
    );
    const countByDate = new Map(dailyRows.map(r => [r.date, parseInt(r.count, 10)]));
    const last14Days = [];
    for (let i = 13; i >= 0; i--) {
      const d = toISTDate(new Date(Date.now() - i * 86400000));
      last14Days.push({ date: d, count: countByDate.get(d) || 0 });
    }

    let cumulative = 0;
    const growthSeries = dailyRows.map(r => {
      cumulative += parseInt(r.count, 10);
      return { date: r.date, daily: parseInt(r.count, 10), total: cumulative };
    });

    const weeklyTrend = [];
    for (let w = 5; w >= 0; w--) {
      const end   = toISTDate(new Date(Date.now() -  w      * 7 * 86400000));
      const start = toISTDate(new Date(Date.now() - (w * 7 + 6) * 86400000));
      const { rows: [wc] } = await query('SELECT COUNT(*) AS c FROM registrations WHERE registered_date >= $1 AND registered_date <= $2', [start, end]);
      weeklyTrend.push({ label: `${start.slice(5)}..${end.slice(5)}`, start, end, count: parseInt(wc.c, 10) });
    }

    const monthlyRows = await all(
      "SELECT LEFT(registered_date,7) AS month, COUNT(*) AS count FROM registrations GROUP BY LEFT(registered_date,7) ORDER BY month ASC LIMIT 12"
    );

    const byEvent = await all(
      `SELECT e.id, e.title, e.category, e.capacity,
              COUNT(CASE WHEN r.status != 'cancelled' THEN 1 END) AS count
       FROM events e LEFT JOIN registrations r ON r.event_id = e.id
       GROUP BY e.id, e.title, e.category, e.capacity ORDER BY count DESC, e.title ASC`
    );

    const byStatus     = await all('SELECT status, COUNT(*) AS count FROM registrations GROUP BY status ORDER BY count DESC');
    const byDepartment = await all('SELECT department, COUNT(*) AS count FROM registrations GROUP BY department ORDER BY count DESC LIMIT 8');

    return { dailyActivity: last14Days, growthOverTime: growthSeries, weeklyTrends: weeklyTrend, monthlyTrends: monthlyRows, byEvent, byStatus, byDepartment };
  }

  async function upsertEvent(ev, actor) {
    const id = ev.id && String(ev.id).trim()
      ? String(ev.id).trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-')
      : 'evt-' + crypto.randomBytes(3).toString('hex');
    const existing    = await one('SELECT id FROM events WHERE id = $1', [id]);
    const tracksJson  = JSON.stringify(Array.isArray(ev.tracks) ? ev.tracks : String(ev.tracks || '').split(',').map(s => s.trim()).filter(Boolean));
    const capacity    = Math.max(10, parseInt(ev.capacity, 10) || 100);
    const featured    = Boolean(ev.featured);
    const img         = ev.image || 'https://kimi-web-img.moonshot.cn/img/rungta.ac.in/9d49594c1346046ca263a2e79669f2469e4b8e9e.webp';

    if (existing) {
      await run(
        `UPDATE events SET title=$1,category=$2,organizer=$3,event_date=$4,display_date=$5,event_time=$6,venue=$7,capacity=$8,status=$9,featured=$10,badge=$11,summary=$12,tracks_json=$13,image=$14 WHERE id=$15`,
        [ev.title, ev.category||'Technical', ev.organizer||'Rungta University', ev.date, ev.displayDate||ev.date, ev.time||'10:00 AM – 4:00 PM', ev.venue||'Main Auditorium', capacity, ev.status||'open', featured, ev.badge||ev.category||'Campus Event', ev.summary||'', tracksJson, img, id]
      );
      await addAudit(actor || 'Admin', 'Updated Event', ev.title);
    } else {
      await run(
        `INSERT INTO events (id,title,category,organizer,event_date,display_date,event_time,venue,capacity,status,featured,badge,summary,tracks_json,image) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [id, ev.title, ev.category||'Technical', ev.organizer||'Rungta University', ev.date, ev.displayDate||ev.date, ev.time||'10:00 AM – 4:00 PM', ev.venue||'Main Auditorium', capacity, ev.status||'open', featured, ev.badge||ev.category||'Campus Event', ev.summary||'', tracksJson, img]
      );
      await addAudit(actor || 'Admin', 'Created Event', ev.title);
    }
    return mapEvent(await one('SELECT * FROM events WHERE id = $1', [id]));
  }

  async function deleteEvent(id, actor) {
    const existing = await one('SELECT title FROM events WHERE id = $1', [id]);
    if (!existing) return false;
    await run('DELETE FROM events WHERE id = $1', [id]);
    await addAudit(actor || 'Admin', 'Deleted Event', existing.title);
    return true;
  }

  async function upsertSpeaker(sp, actor) {
    const id       = sp.id && String(sp.id).trim() ? String(sp.id).trim() : 'spk-' + crypto.randomBytes(3).toString('hex');
    const existing = await one('SELECT id FROM speakers WHERE id = $1', [id]);
    const tagsJson = JSON.stringify(Array.isArray(sp.tags) ? sp.tags : String(sp.tags || '').split(',').map(s => s.trim()).filter(Boolean));
    const isKeynote = Boolean(sp.isKeynote);
    const img = sp.image || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face';

    if (existing) {
      await run('UPDATE speakers SET name=$1,role=$2,org=$3,event_id=$4,is_keynote=$5,bio=$6,tags_json=$7,image=$8 WHERE id=$9',
        [sp.name, sp.role, sp.org, sp.eventId||'', isKeynote, sp.bio||'', tagsJson, img, id]);
    } else {
      await run('INSERT INTO speakers (id,name,role,org,event_id,is_keynote,bio,tags_json,image) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
        [id, sp.name, sp.role, sp.org, sp.eventId||'', isKeynote, sp.bio||'', tagsJson, img]);
    }
    await addAudit(actor || 'Admin', existing ? 'Updated Speaker' : 'Added Speaker', sp.name);
    return one('SELECT * FROM speakers WHERE id = $1', [id]);
  }

  async function deleteSpeaker(id, actor) {
    const existing = await one('SELECT name FROM speakers WHERE id = $1', [id]);
    if (!existing) return false;
    await run('DELETE FROM speakers WHERE id = $1', [id]);
    await addAudit(actor || 'Admin', 'Deleted Speaker', existing.name);
    return true;
  }

  async function upsertVenue(v, actor) {
    const id       = v.id && String(v.id).trim() ? String(v.id).trim() : 'venue-' + crypto.randomBytes(3).toString('hex');
    const existing = await one('SELECT id FROM venues WHERE id = $1', [id]);
    const cap      = Math.max(10, parseInt(v.capacity, 10) || 100);
    if (existing) {
      await run('UPDATE venues SET name=$1,block=$2,capacity=$3,facilities=$4,status=$5 WHERE id=$6',
        [v.name, v.block, cap, v.facilities||'', v.status||'Available', id]);
    } else {
      await run('INSERT INTO venues (id,name,block,capacity,facilities,status) VALUES ($1,$2,$3,$4,$5,$6)',
        [id, v.name, v.block, cap, v.facilities||'', v.status||'Available']);
    }
    await addAudit(actor || 'Admin', existing ? 'Updated Venue' : 'Added Venue', v.name);
    return one('SELECT * FROM venues WHERE id = $1', [id]);
  }

  async function deleteVenue(id, actor) {
    const existing = await one('SELECT name FROM venues WHERE id = $1', [id]);
    if (!existing) return false;
    await run('DELETE FROM venues WHERE id = $1', [id]);
    await addAudit(actor || 'Admin', 'Deleted Venue', existing.name);
    return true;
  }

  async function updateAnnouncement(ann, actor) {
    const payload = {
      enabled: Boolean(ann.enabled),
      badge:    String(ann.badge    || 'CAMPUS NOTICE').trim(),
      text:     String(ann.text     || '').trim(),
      linkText: String(ann.linkText || 'Register Free →').trim(),
      linkUrl:  String(ann.linkUrl  || 'register.html').trim()
    };
    await run(
      "INSERT INTO site_settings (key,value_json) VALUES ('announcement',$1) ON CONFLICT (key) DO UPDATE SET value_json = EXCLUDED.value_json",
      [JSON.stringify(payload)]
    );
    await addAudit(actor || 'Admin', 'Updated Announcement', payload.enabled ? 'Enabled' : 'Disabled');
    return payload;
  }

  /* ── init & return ── */
  async function init() {
    await initSchema();
    await seedIfEmpty();
  }

  return {
    pool,
    init,
    toISTDate,
    getPublicCatalog,
    createRegistration,
    verifyRegistration,
    authenticateAdmin,
    getSessionAdmin,
    revokeSession,
    getAdminOverview,
    listRegistrations,
    listAllFilteredRegistrationsForExport,
    getRegistrationById,
    recordEmailLog,
    getEmailLogByRegistrationId,
    updateRegistrationStatus,
    deleteRegistration,
    getAnalytics,
    upsertEvent,
    deleteEvent,
    upsertSpeaker,
    deleteSpeaker,
    upsertVenue,
    deleteVenue,
    updateAnnouncement
  };
}

module.exports = { createDatabase, hashPassword, verifyPassword };
