"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import AuthCard,{Field,inputCls} from "@/components/AuthCard";
import { useAuth } from "@/store/auth";
import { useAdmin } from "@/store/admin";
import { ApiError, register as registerWithBackend } from "@/lib/api";
import { CheckCircle2, Eye, EyeOff } from "lucide-react";
import { COUNTRIES } from "@/lib/countries";

type SignupForm={email:string;password:string;confirmPassword:string;displayName:string;dateOfBirth:string;country:string;terms:boolean};
type SignupErrorField=keyof SignupForm|"form";
type SignupErrors=Partial<Record<SignupErrorField,string>>;
type TextField=Exclude<keyof SignupForm,"terms"|"country">;

export default function Signup(){
 const setUser=useAuth(s=>s.setUser);const open=useAdmin(s=>s.config.signupsOpen);
 const [form,setForm]=useState<SignupForm>({email:"",password:"",confirmPassword:"",displayName:"",dateOfBirth:"",country:"",terms:false});
 const [errors,setErrors]=useState<SignupErrors>({});const [busy,setBusy]=useState(false);const [ok,setOk]=useState(false);const [showPasswords,setShowPasswords]=useState(false);
 const updateText=(key:TextField)=>(event:ChangeEvent<HTMLInputElement>)=>{setForm(current=>({...current,[key]:event.target.value}));setErrors(current=>({...current,[key]:undefined,form:undefined}))};
 const updateTerms=(event:ChangeEvent<HTMLInputElement>)=>{setForm(current=>({...current,terms:event.target.checked}));setErrors(current=>({...current,terms:undefined}))};
 const submit=async(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();const nextErrors:SignupErrors={};
  const email=form.email.trim();const displayName=form.displayName.trim();
  if(!/^\S+@\S+\.\S+$/.test(email))nextErrors.email="Enter a valid email address.";
  if(form.password.length<8)nextErrors.password="Password must contain at least 8 characters.";
  if(form.confirmPassword!==form.password)nextErrors.confirmPassword="Passwords do not match.";
  if(!displayName)nextErrors.displayName="Enter a display name.";else if(displayName.length>150)nextErrors.displayName="Use 150 characters or fewer.";
  if(!form.dateOfBirth)nextErrors.dateOfBirth="Enter your date of birth.";
  else {
   const today=new Date();const minimum=new Date(today.getFullYear()-13,today.getMonth(),today.getDate());
   if(new Date(`${form.dateOfBirth}T00:00:00`) > minimum)nextErrors.dateOfBirth="You must be at least 13.";
  }
  if(!form.country)nextErrors.country="Select your country.";
  if(!form.terms)nextErrors.terms="Confirm that you meet the minimum age and accept the Terms and Privacy Policy.";
  setErrors(nextErrors);if(Object.keys(nextErrors).length)return;
  setBusy(true);try{const result=await registerWithBackend({email,password:form.password,display_name:displayName,date_of_birth:form.dateOfBirth,country:form.country});setUser(result.user.display_name,result.user.email);setOk(true)}
  catch(error){setErrors({form:error instanceof ApiError?error.message:"Could not create your account."})}finally{setBusy(false)}};
 if(!open)return <AuthCard title="Sign-ups are paused"><p className="text-center text-muted">New accounts are temporarily unavailable. Please try again later.</p><p className="mt-5 text-center"><Link href="/login" className="font-semibold underline">Log in</Link></p></AuthCard>;
 if(ok)return <AuthCard title="Welcome to Scooobi"><div className="text-center"><CheckCircle2 aria-hidden="true" className="mx-auto mb-4 text-accent" size={40}/><p className="text-muted">Your account is ready, {form.displayName.trim()}. You are signed in.</p><Link href="/" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-8 font-bold text-black">Continue to Scooobi</Link></div></AuthCard>;
 const fieldClass=(key:TextField)=>`${inputCls} ${errors[key]?"border-red-400 focus:border-red-400":""}`;
 return <AuthCard title="Create your Scooobi account" subtitle="Just the essentials. Set up your listener account and get straight to the music." wide>
  <form onSubmit={submit} noValidate>
   <div className="grid gap-x-6 sm:grid-cols-2">
    <Field id="signup-name" label="Display name" error={errors.displayName}><input id="signup-name" name="name" autoComplete="name" maxLength={150} required value={form.displayName} onChange={updateText("displayName")} aria-invalid={Boolean(errors.displayName)} aria-describedby={errors.displayName?"signup-name-error":undefined} className={fieldClass("displayName")} placeholder="How should we address you?"/></Field>
    <Field id="signup-email" label="Email address" error={errors.email}><input id="signup-email" name="email" type="email" autoComplete="email" inputMode="email" required value={form.email} onChange={updateText("email")} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email?"signup-email-error":undefined} className={fieldClass("email")} placeholder="name@example.com"/></Field>
    <Field id="signup-password" label="Password" error={errors.password}><div className="relative"><input id="signup-password" name="new-password" type={showPasswords?"text":"password"} autoComplete="new-password" minLength={8} required value={form.password} onChange={updateText("password")} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password?"signup-password-error":"signup-password-hint"} className={`${fieldClass("password")} pr-12`} placeholder="At least 8 characters"/><button type="button" aria-label={showPasswords?"Hide passwords":"Show passwords"} aria-pressed={showPasswords} onClick={()=>setShowPasswords(value=>!value)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r text-muted hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">{showPasswords?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>{!errors.password&&<p id="signup-password-hint" className="mt-2 text-xs text-muted">Use at least 8 characters.</p>}</Field>
    <Field id="signup-confirm-password" label="Confirm password" error={errors.confirmPassword}><input id="signup-confirm-password" name="confirm-password" type={showPasswords?"text":"password"} autoComplete="new-password" required value={form.confirmPassword} onChange={updateText("confirmPassword")} aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword?"signup-confirm-password-error":undefined} className={fieldClass("confirmPassword")} placeholder="Enter your password again"/></Field>
    <Field id="signup-date-of-birth" label="Date of birth" error={errors.dateOfBirth}><input id="signup-date-of-birth" name="date-of-birth" type="date" autoComplete="bday" required value={form.dateOfBirth} onChange={updateText("dateOfBirth")} aria-invalid={Boolean(errors.dateOfBirth)} aria-describedby={errors.dateOfBirth?"signup-date-of-birth-error":undefined} className={fieldClass("dateOfBirth")}/></Field>
    <Field id="signup-country" label="Country" error={errors.country}><select id="signup-country" name="country" autoComplete="country-name" required value={form.country} onChange={e=>{setForm(current=>({...current,country:e.target.value}));setErrors(current=>({...current,country:undefined,form:undefined}))}} aria-invalid={Boolean(errors.country)} aria-describedby={errors.country?"signup-country-error":undefined} className={`${inputCls} ${errors.country?"border-red-400 focus:border-red-400":""}`}><option value="">Select your country</option>{COUNTRIES.map(country=><option key={country} value={country}>{country}</option>)}</select></Field>
   </div>
   <div className="border-t border-white/10 pt-5">
    <label htmlFor="signup-terms" className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-white/80"><input id="signup-terms" type="checkbox" required checked={form.terms} onChange={updateTerms} aria-invalid={Boolean(errors.terms)} aria-describedby={errors.terms?"signup-terms-error":undefined} className="mt-1 h-4 w-4 shrink-0 accent-white"/><span>I agree to the <Link href="/legal#Terms" className="underline underline-offset-4 hover:text-white">Terms</Link> and <Link href="/legal#Privacy" className="underline underline-offset-4 hover:text-white">Privacy Policy</Link>, and confirm I am at least 13 (or meet any higher age requirement where I live).</span></label>
    {errors.terms&&<p id="signup-terms-error" role="alert" className="mt-2 text-sm text-red-400">{errors.terms}</p>}
    {errors.form&&<p role="alert" className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">{errors.form}</p>}
    <button type="submit" disabled={busy} className="mt-6 min-h-12 w-full rounded-full bg-accent px-6 font-bold text-black transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-60">{busy?"Creating account…":"Create account"}</button>
   </div>
  </form>
  <p className="mt-6 text-center text-sm text-muted">Already have an account? <Link href="/login" className="font-semibold text-white underline underline-offset-4">Log in</Link></p>
 </AuthCard>
}
