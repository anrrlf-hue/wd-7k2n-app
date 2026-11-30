import UndonRebuild from "@/components/undon-rebuild";
import UndonWorld from "@/components/undon-world";
const pages:Record<string,string>={home:"home",all:"all",classic:"classic",career:"career",tarot:"tarot",palm:"palm",popular:"popular",scenario:"scenario",love:"relations",loveHub:"relations",money:"career",tarotHub:"tarot",special:"palm",choose:"all"};
export default async function Explore({params}:{params:Promise<{section:string}>}){const {section}=await params;if(pages[section])return <UndonWorld initial={pages[section]}/>;return <UndonRebuild/>;}
