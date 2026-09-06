import type { Song } from "../../../../types/song";
import { ThemedSongLayout } from "../ThemedSongLayout/ThemedSongLayout";
import "./FriendshipLayout.css";

type FriendshipLayoutProps = {
	song: Song;
};

export function FriendshipLayout({ song }: FriendshipLayoutProps) {
	return <ThemedSongLayout song={song} />;
}