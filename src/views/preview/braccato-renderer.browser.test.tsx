import { useAudioStore } from "@/stores/audio";
import { render } from "@/test/render";
import { BraccatoRenderer } from "@/views/preview/braccato-renderer";
import { afterEach, describe, expect, it } from "vitest";

function makeAudio(src: string): HTMLAudioElement {
  const audio = document.createElement("audio");
  audio.id = "composer-audio";
  audio.src = src;
  document.body.appendChild(audio);
  return audio;
}

async function waitFor(predicate: () => boolean, timeout = 1000): Promise<void> {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      if (predicate()) return resolve();
      if (Date.now() - start > timeout) return reject(new Error("waitFor timeout"));
      requestAnimationFrame(tick);
    };
    tick();
  });
}

afterEach(() => {
  for (const el of document.querySelectorAll("#composer-audio")) {
    el.remove();
  }
});

describe("BraccatoRenderer", () => {
  it("does not bind to #composer-audio before the audio element is registered", async () => {
    const screen = await render(<BraccatoRenderer ttmlString="<tt></tt>" />);
    const el = screen.container.querySelector("braccato-lyrics");
    expect(el?.getAttribute("source")).toBeNull();
  });

  it("rebinds when the registered audio element is replaced", async () => {
    const firstAudio = makeAudio("https://example.test/first.mp3");
    useAudioStore.setState({ audioElement: firstAudio });

    const screen = await render(<BraccatoRenderer ttmlString="<tt></tt>" />);
    await waitFor(
      () => screen.container.querySelector("braccato-lyrics")?.getAttribute("source") === "#composer-audio",
    );
    const firstRenderer = screen.container.querySelector("braccato-lyrics");

    firstAudio.remove();
    const secondAudio = makeAudio("https://example.test/second.mp3");
    useAudioStore.setState({ audioElement: secondAudio });

    await waitFor(() => screen.container.querySelector("braccato-lyrics") !== firstRenderer);
    const secondRenderer = screen.container.querySelector("braccato-lyrics");
    expect(secondRenderer?.getAttribute("source")).toBe("#composer-audio");
  });
});
