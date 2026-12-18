class DataFetcher {
    constructor() {}
    _toSongData(t) {
        return {
            mbid: String(t.trackId),
            name: t.trackName,
            duration: t.trackTimeMillis,
            artist: { name: t.artistName },
            album: {
                title: t.collectionName,
                image: [
                    {
                        size: 'large',
                        '#text': (t.artworkUrl100 || '').replace('100x100', '600x600'),
                    },
                ],
            },
        };
    }

    async getSongInfos(name, limit = 1) {
        try {
            const url =
                `https://itunes.apple.com/search?term=${encodeURIComponent(name)}` +
                `&media=music&entity=song&limit=${limit}`;

            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const { results = [] } = await response.json();

            return results
                .filter((t) => t.trackId && t.trackName)
                .map((t) => new Song(this._toSongData(t)));
        } catch (err) {
            console.error('Failed to search songs:', err);
            return [];
        }
    }

    async getTrackById(id) {
        try {
            const response = await fetch(
                `https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}`
            );
            if (!response.ok) return null;

            const { results = [] } = await response.json();
            const t = results[0];
            if (!t || !t.trackName) return null;

            return new Song(this._toSongData(t));
        } catch (err) {
            console.error('Failed to fetch track by id:', err);
            return null;
        }
    }

    async getSongLyrics(artistName, trackName) {
        try {
            const response = await fetch(
                `https://lrclib.net/api/search?q=${encodeURIComponent(`${artistName} ${trackName}`)}`
            );
            if (!response.ok) return null;

            const result = await response.json();
            if (!Array.isArray(result)) return null;

            const filteredResult = result.filter(
                (data) =>
                    data.trackName?.toLowerCase().trim() ===
                    trackName.toLowerCase().trim()
            );

            return filteredResult[0] ?? result[0] ?? null;
        } catch (err) {
            console.error('Failed to fetch lyrics:', err);
            return null;
        }
    }
}
