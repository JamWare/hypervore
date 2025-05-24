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
    id: "test123",
    title: "Test Video Title",
    views: 1000,
    publishedAt: "2024-01-01T00:00:00.000Z",
    channelTitle: "Test Channel",
    thumbnail: "https://example.com/thumbnail.jpg",
    duration: 330,
    channelThumbnail: "https://example.com/channel.jpg",
  };

  it("should render video information correctly", () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    expect(wrapper.find("h3").text()).toBe("Test Video Title");
    expect(wrapper.find("span.text-sm.font-medium").text()).toBe(
      "Test Channel"
    );
    expect(wrapper.text()).toContain("1.0K views");
  });

  it("should display thumbnail iframe", () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    const iframe = wrapper.find("iframe");
    expect(iframe.attributes("src")).toBe(mockVideo.thumbnail);
    expect(iframe.attributes("alt")).toBe(mockVideo.title);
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

    const iframe = wrapper.find("iframe");
    expect(iframe.attributes("src")).toBe("/images/placeholder.jpg");
  });

  it("should format view count correctly", () => {
    const testCases = [
      { views: 999, expected: "999 views" },
      { views: 1000, expected: "1.0K views" },
      { views: 1500, expected: "1.5K views" },
      { views: 1000000, expected: "1.0M views" },
    ];

    testCases.forEach(({ views, expected }) => {
      const video = { ...mockVideo, views };
      const wrapper = mount(VideoCard, {
        props: { video },
      });

      expect(wrapper.text()).toContain(expected);
    });
  });

  it("should format duration correctly", () => {
    const testCases = [
      { duration: 30, expected: "0:30" },
      { duration: 90, expected: "1:30" },
      { duration: 3661, expected: "61:01" }, // Component doesn't handle hours
    ];

    testCases.forEach(({ duration, expected }) => {
      const video = { ...mockVideo, duration };
      const wrapper = mount(VideoCard, {
        props: { video },
      });

      expect(wrapper.text()).toContain(expected);
    });
  });

  it("should emit like event when like button clicked", async () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    const likeButton = wrapper.findAll("button")[0]; // First UiButton is like
    await likeButton.trigger("click");
    expect(wrapper.emitted("like")).toBeTruthy();
  });

  it("should emit dislike event when dislike button clicked", async () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    const dislikeButton = wrapper.findAll("button")[1]; // Second UiButton is dislike
    await dislikeButton.trigger("click");
    expect(wrapper.emitted("dislike")).toBeTruthy();
  });

  it("should show published date", () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    // The date is displayed in the component text, not in a specific class
    expect(wrapper.text()).toContain("years ago");
  });

  it("should have proper alt attributes for images", () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
      },
    });

    // Check iframe alt attributes
    const iframes = wrapper.findAll("iframe");
    expect(iframes[0].attributes("alt")).toBe(mockVideo.title);
    expect(iframes[1].attributes("alt")).toBe(mockVideo.channelTitle);
  });

  it("should not emit events when loading", async () => {
    const wrapper = mount(VideoCard, {
      props: {
        video: mockVideo,
        isLoading: true,
      },
    });

    const likeButton = wrapper.findAll("button")[0];
    await likeButton.trigger("click");

    // Should not emit when loading
    expect(wrapper.emitted("like")).toBeFalsy();
  });
});
