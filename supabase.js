// supabase.js
import { createClient } from '@supabase/supabase-js'

// 👉 เปลี่ยนค่าด้านล่างเป็นของคุณเอง
const SUPABASE_URL = 'https://cisjnphkxmttbczprlik.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNpc2pucGhreG10dGJjenBybGlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODQ2OTEsImV4cCI6MjA3NDQ2MDY5MX0.X3lXnFYazLpgSBOBnbVWBAuplygGSvDFpLnhFcPO3zw'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
