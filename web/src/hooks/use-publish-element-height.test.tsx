import { render } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it } from "vitest";

import { usePublishElementHeight } from "./use-publish-element-height";

function Harness({ cssVarName }: { cssVarName: string }) {
  const ref = useRef<HTMLDivElement>(null);
  usePublishElementHeight(ref, cssVarName);
  return <div ref={ref}>content</div>;
}

describe("usePublishElementHeight", () => {
  it("publishes the element's offsetHeight to a CSS custom property on mount", () => {
    render(<Harness cssVarName="--test-height" />);

    // jsdom doesn't perform real layout, so offsetHeight is always 0 --
    // this still exercises the real set-on-mount code path and format.
    expect(document.documentElement.style.getPropertyValue("--test-height")).toBe("0px");
  });
});
