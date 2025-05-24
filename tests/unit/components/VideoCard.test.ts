import { describe, it, expect, vi } from "vitest";
import { mount } from "@vue/test-utils";
import VideoCard from "~/components/video/VideoCard.vue";

// Mock Nuxt composables
vi.mock("#app", () => ({
  useNuxtApp: () => ({
    $router: {
      push: vi.fn(),
    },
  }),
}));

describe("VideoCard Component", () => {
  const mockVideo = {
    _id: "test123",
    title: "Test Video Title",
    description: "Test video description",
    views: 1000,
    likes: 100,
    publishedAt: new Date("2024-01-01"),
    source: "youtube",
    channelTitle: "Test Channel",
    thumbnail: "https://example.com/thumbnail.jpg",
    videoUrl: "https://youtube.com/watch?v=test123",
    duration: 330,
    youtubeId: "test123",
  };

  it("should render video information correctly", () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    expect(wrapper.find("h3").text()).toBe("Test Video Title");
    expect(wrapper.find(".channel-title").text()).toBe("Test Channel");
    expect(wrapper.find(".view-count").text()).toContain("1K");
  });

  it("should display thumbnail image", () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    const img = wrapper.find("img");
    expect(img.attributes("src")).toBe(mockVideo.thumbnail);
    expect(img.attributes("alt")).toBe(mockVideo.title);
  });

  it("should handle missing thumbnail gracefully", () => {
    const videoWithoutThumbnail = {
      ...mockVideo,
      thumbnail: "",
    };

    const wrapper = mount(VideoCard, {
      props: {
        video: videoWithoutThumbnail,
      },
    });

    const img = wrapper.find("img");
    expect(img.attributes("src")).toBe("/images/placeholder.jpg");
  });

  it("should format view count correctly", () => {
    const testCases = [
      { views: 999, expected: "999" },
      { views: 1000, expected: "1K" },
      { views: 1500, expected: "1.5K" },
      { views: 1000000, expected: "1M" },
    ];

    testCases.forEach(({ views, expected }) => {
      const video = { ...mockVideo, views };
      const wrapper = mount(VideoCard, {
        props: { video },
      });

      expect(wrapper.find(".view-count").text()).toContain(expected);
    });
  });

  it("should format duration correctly", () => {
    const testCases = [
      { duration: 30, expected: "0:30" },
      { duration: 90, expected: "1:30" },
      { duration: 3661, expected: "1:01:01" },
    ];

    testCases.forEach(({ duration, expected }) => {
      const video = { ...mockVideo, duration };
      const wrapper = mount(VideoCard, {
        props: { video },
      });

      expect(wrapper.find(".duration").text()).toBe(expected);
    });
  });

  it("should emit click event when clicked", async () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    await wrapper.trigger("click");
    expect(wrapper.emitted("click")).toBeTruthy();
    expect(wrapper.emitted("click")?.[0]).toEqual([mockVideo]);
  });

  it("should handle different video sources", () => {
    const sources = ["youtube", "vimeo", "instagram"];

    sources.forEach((source) => {
      const video = { ...mockVideo, source };
      const wrapper = mount(VideoCard, {
        props: { video },
      });

      expect(wrapper.find(".source-badge").text()).toBe(source.toUpperCase());
    });
  });

  it("should show published date", () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    const dateElement = wrapper.find(".published-date");
    expect(dateElement.exists()).toBe(true);
    // Should format date appropriately
  });

  it("should be accessible", () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    // Check for proper ARIA attributes
    expect(wrapper.attributes("role")).toBe("button");
    expect(wrapper.attributes("tabindex")).toBe("0");
    expect(wrapper.attributes("aria-label")).toContain(mockVideo.title);
  });

  it("should handle keyboard navigation", async () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    // Test Enter key
    await wrapper.trigger("keydown.enter");
    expect(wrapper.emitted("click")).toBeTruthy();

    // Test Space key
    await wrapper.trigger("keydown.space");
    expect(wrapper.emitted("click")).toHaveLength(2);
  });
});
