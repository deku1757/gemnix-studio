
import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

const CrowdCanvas = ({ src, rows = 15, cols = 7 }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    let animationStarted = false;

    const stage = { width: 0, height: 0 };
    const allPeeps = [];
    const availablePeeps = [];
    const crowd = [];

    const randomRange = (min, max) =>
      min + Math.random() * (max - min);

    const randomIndex = (array) =>
      Math.floor(Math.random() * array.length);

    const removeRandom = (array) =>
      array.splice(randomIndex(array), 1)[0];

    const resetPeep = (peep) => {
      const direction = Math.random() > 0.5 ? 1 : -1;

      const offsetY =
        100 -
        250 * gsap.parseEase("power2.in")(Math.random());

      const startY = stage.height - peep.height + offsetY;

      let startX;
      let endX;

      if (direction === 1) {
        startX = -peep.width;
        endX = stage.width;
        peep.scaleX = 1;
      } else {
        startX = stage.width + peep.width;
        endX = 0;
        peep.scaleX = -1;
      }

      peep.x = startX;
      peep.y = startY;
      peep.anchorY = startY;

      return { startX, startY, endX };
    };

    const createPeep = (image, rect) => {
      const peep = {
        image,
        rect,
        width: rect[2],
        height: rect[3],
        x: 0,
        y: 0,
        anchorY: 0,
        scaleX: 1,
        walk: null,

        render(context) {
          context.save();
          context.translate(this.x, this.y);
          context.scale(this.scaleX, 1);

          context.drawImage(
            this.image,
            this.rect[0],
            this.rect[1],
            this.rect[2],
            this.rect[3],
            0,
            0,
            this.width,
            this.height
          );

          context.restore();
        },
      };

      return peep;
    };

    const normalWalk = (peep, props) => {
      const { startY, endX } = props;
      const xDuration = 10;
      const yDuration = 0.25;

      const timeline = gsap.timeline();

      timeline.timeScale(randomRange(0.5, 1.5));

      timeline.to(
        peep,
        {
          duration: xDuration,
          x: endX,
          ease: "none",
        },
        0
      );

      timeline.to(
        peep,
        {
          duration: yDuration,
          repeat: xDuration / yDuration,
          yoyo: true,
          y: startY - 10,
        },
        0
      );

      return timeline;
    };

    const removePeepFromCrowd = (peep) => {
      const index = crowd.indexOf(peep);

      if (index !== -1) {
        crowd.splice(index, 1);
        availablePeeps.push(peep);
      }
    };

    const addPeepToCrowd = () => {
      if (cancelled || availablePeeps.length === 0) return;

      const peep = removeRandom(availablePeeps);
      const props = resetPeep(peep);

      const timeline = normalWalk(peep, props);

      peep.walk = timeline;

      timeline.eventCallback("onComplete", () => {
        if (cancelled) return;

        removePeepFromCrowd(peep);
        addPeepToCrowd();
      });

      crowd.push(peep);
      crowd.sort((a, b) => a.anchorY - b.anchorY);

      return peep;
    };

    const initCrowd = () => {
      while (availablePeeps.length > 0) {
        const peep = addPeepToCrowd();

        if (peep?.walk) {
          peep.walk.progress(Math.random());
        }
      }
    };

    const render = () => {
      if (cancelled) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      crowd.forEach((peep) => {
        peep.render(ctx);
      });
    };

    const resize = () => {
      if (cancelled || !animationStarted) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      stage.width = canvas.clientWidth;
      stage.height = canvas.clientHeight;

      canvas.width = Math.round(stage.width * dpr);
      canvas.height = Math.round(stage.height * dpr);

      crowd.forEach((peep) => {
        peep.walk?.kill();
      });

      crowd.length = 0;
      availablePeeps.length = 0;
      availablePeeps.push(...allPeeps);

      initCrowd();
      render();
    };

    const image = new Image();

    image.onload = () => {
      if (cancelled) return;

      const rectWidth = image.naturalWidth / rows;
      const rectHeight = image.naturalHeight / cols;

      for (let i = 0; i < rows * cols; i++) {
        const rect = [
          (i % rows) * rectWidth,
          Math.floor(i / rows) * rectHeight,
          rectWidth,
          rectHeight,
        ];

        allPeeps.push(createPeep(image, rect));
      }

      availablePeeps.push(...allPeeps);

      animationStarted = true;
      resize();

      gsap.ticker.add(render);
    };

    image.onerror = () => {
      console.error("GEMNIX crowd image could not be loaded:", src);
    };

    image.src = src;

    window.addEventListener("resize", resize);

    return () => {
      cancelled = true;

      window.removeEventListener("resize", resize);
      gsap.ticker.remove(render);

      crowd.forEach((peep) => {
        peep.walk?.kill();
      });

      image.onload = null;
      image.onerror = null;
    };
  }, [src, rows, cols]);

  return (
    <canvas
      ref={canvasRef}
      className="crowd-canvas"
      aria-hidden="true"
    />
  );
};

export default CrowdCanvas;
