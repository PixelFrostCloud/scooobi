import TopNavigation from "./TopNavigation";
import ShellBody from "./ShellBody";
import BottomMusicPlayer from "./BottomMusicPlayer";
import MobileNavigation from "./MobileNavigation";
import MobilePlayer from "./MobilePlayer";
import AudioEngine from "./AudioEngine";
import ResponsiveDefaults from "./ResponsiveDefaults";
import CreatePlaylistModal from "./CreatePlaylistModal";
import LoginGate from "./LoginGate";
import GlobalDialogs from "./GlobalDialogs";
import FullscreenPlayer from "./FullscreenPlayer";
import MiniPlayer from "./MiniPlayer";
import VideoEngine from "./VideoEngine";
import Toast from "./Toast";
import PlatformNotices from "./PlatformNotices";
import CatalogSync from "./CatalogSync";
import AdPlayer from "./AdPlayer";
export default function AppShell({children}:{children:React.ReactNode}){
 return <div className="app-viewport flex flex-col bg-black"><a href="#main" className="skip">Skip to main content</a><PlatformNotices/><TopNavigation/>
  <ShellBody>{children}</ShellBody>
  <ResponsiveDefaults/><AudioEngine/><MobilePlayer/><BottomMusicPlayer/><MobileNavigation/><CreatePlaylistModal/><LoginGate/><GlobalDialogs/><FullscreenPlayer/><VideoEngine/><MiniPlayer/><AdPlayer/><Toast/><CatalogSync/></div>}
