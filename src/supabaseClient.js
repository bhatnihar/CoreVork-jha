import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://lvupndqwqpwzmhgmyadv.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx2dXBuZHF3cXB3em1oZ215YWR2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0Mzg2MTksImV4cCI6MjA5NjAxNDYxOX0.xbh7tB1UF6Fmqdzod4elVKOphnVmt0arb0GKw_EZDk0'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)