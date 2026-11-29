import { ListenerProfile } from "@/components/FriendActivityView";
export default async function User({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const userId=Number(id);
 if(!Number.isSafeInteger(userId)||userId<1)return <div className="p-8"><h1 className="text-2xl font-bold">Listener profile unavailable</h1></div>;
 return <ListenerProfile userId={userId}/>;
}
