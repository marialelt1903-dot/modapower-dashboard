import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bkgvotlpuuhzhxrhvdmp.supabase.co';
const supabaseKey = 'sb_publishable_gtfuxr2DlJVw9LUzBVTA_g_xhzZMBZp'; 

export const supabase = createClient(supabaseUrl, supabaseKey);