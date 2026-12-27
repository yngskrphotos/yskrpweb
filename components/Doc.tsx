export default function Doc({title,updated,sections}:{title:string;updated:string;sections:[string,string[]][]}){
return(<main className="mx-auto max-w-3xl px-5 py-16 md:px-12"><a href="/" className="font-semibold underline">Back to home</a><h1 className="xerox mt-6 !text-6xl">{title}</h1><p className="mt-3 text-mute">Last updated: {updated}</p>
{sections.map(([h,ps])=><section key={h} className="mt-10"><h2 className="!text-3xl">{h}</h2>{ps.map((p,i)=>p.startsWith("- ")?<p key={i} className="mt-1 pl-5">• {p.slice(2)}</p>:<p key={i} className="mt-3">{p}</p>)}</section>)}</main>)}
