'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function getCaseStudies() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { data: null, error: 'Unauthorized' };

  const { data, error } = await supabase
    .from('case_studies')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  return { data, error: error?.message || null };
}

export async function createCaseStudy(title: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { data: null, error: 'Unauthorized' };

  const slug = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 60);

  const { data, error } = await supabase
    .from('case_studies')
    .insert({
      user_id: user.id,
      title,
      slug,
      status: 'draft',
      content: {},
      research: {},
    })
    .select()
    .single();

  if (!error) {
    revalidatePath('/case-studies');
    revalidatePath('/dashboard');
  }

  return { data, error: error?.message || null };
}

export async function deleteCaseStudy(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: 'Unauthorized' };

  const { error } = await supabase
    .from('case_studies')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (!error) {
    revalidatePath('/case-studies');
    revalidatePath('/dashboard');
  }

  return { error: error?.message || null };
}

export async function getCaseStudy(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { data: null, error: 'Unauthorized' };

  const { data, error } = await supabase
    .from('case_studies')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  return { data, error: error?.message || null };
}
