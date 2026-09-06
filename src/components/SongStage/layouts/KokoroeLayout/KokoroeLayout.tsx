import type { Song } from "../../../../types/song";
import { ThemedSongLayout } from "../ThemedSongLayout/ThemedSongLayout";
import "./KokoroeLayout.css";

type KokoroeLayoutProps = {
	song: Song;
};

export function KokoroeLayout({ song }: KokoroeLayoutProps) {
	return <ThemedSongLayout song={song} />;
}