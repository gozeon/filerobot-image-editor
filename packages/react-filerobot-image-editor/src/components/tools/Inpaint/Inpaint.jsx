/** External Dependencies */
import React, { useState, useCallback } from 'react';
import Konva from 'konva';


/** Internal Dependencies */
import {
  HIDE_LOADER,
  SET_ORIGINAL_IMAGE,
  SHOW_LOADER,
  REMOVE_ANNOTATIONS,
} from 'actions';
import { useStore, useTransformedImgData } from 'hooks';
import getProperDimensions from 'utils/getProperDimensions';
import { TOOLS_IDS } from 'utils/constants';
import loadImage from 'utils/loadImage';
import {
  StyledInpaintWrapper,
  StyledInpaintInput,
  StyledButton
} from './Inpaint.styled';

const Inpaint = () => {
  const {
    color,
    config,
    t,
    originalImage,
    annotations,
    resize = {},
    dispatch,
    adjustments: { crop, rotation = 0 },
    shownImageDimensions, } = useStore();

  const [prompt, setPrompt] = useState("移除标记");
  const [mask, setMask] = useState("");

  const handleLoading = (loadingPromisesFn = () => []) => {
    dispatch({ type: SHOW_LOADER });

    return Promise.all(loadingPromisesFn()).finally(() => {
      dispatch({ type: HIDE_LOADER });
    });
  };


  const setNewOriginalImage = useCallback((newOriginalImage) => {
    dispatch({
      type: SET_ORIGINAL_IMAGE,
      payload: {
        originalImage: newOriginalImage,
      },
    });
  }, []);

  function exportPureInpaintMask(annotations, shownImageDimensions, originalImage) {
    const inpaintList = Object.values(annotations || {}).filter(
      (item) => item.name === TOOLS_IDS.INPAINT
    );

    const container = document.createElement('div');
    const stage = new Konva.Stage({
      container,
      width: shownImageDimensions.width,
      height: shownImageDimensions.height,
    });

    const layer = new Konva.Layer();

    layer.add(new Konva.Rect({
      x: 0,
      y: 0,
      width: shownImageDimensions.width,
      height: shownImageDimensions.height,
      fill: '#000000',
    }));

    inpaintList.forEach((attrs) => {
      layer.add(new Konva.Line({
        ...attrs,
        fill: '#FFFFFF',
        stroke: '#FFFFFF',
        opacity: 1,
        shadowEnabled: false,
      }));
    });

    stage.add(layer);

    const maskBase64 = stage.toDataURL({
      mimeType: 'image/png',
      pixelRatio: originalImage.width / shownImageDimensions.width,
    });

    stage.destroy();

    return maskBase64;
  }

  const triggerInpaint = () => {
    handleLoading(() => [
      (async () => {
        const maskBase64 = exportPureInpaintMask(annotations, shownImageDimensions, originalImage)
        // setMask(maskUrl)

        try {
          if (typeof config.onInpaint === 'function') {
            const newImg = await config.onInpaint({
              originalImage,
              maskBase64,
              prompt,
            });

            if (newImg) {
              loadImage(newImg, config.defaultSavedImageName, config.noCrossOrigin).then(setNewOriginalImage)
            }

            // remove mask
            const inpaintIdsList = Object.values(annotations || {}).filter(
              (item) => item.name === TOOLS_IDS.INPAINT
            ).map(o => o.id);

            console.log(inpaintIdsList)
            dispatch({
              type: REMOVE_ANNOTATIONS,
              payload: {
                annotationsIds: inpaintIdsList,
              },
            });

          }
        } catch(error) {
          alert(error.message)
        }
      })(),
    ])
  }


  return (
    <StyledInpaintWrapper className="FIE_Inpaint-tool">

      <StyledInpaintInput
        size="sm"
        value={prompt}
        onChange={e => setPrompt(e.target.value)}
      ></StyledInpaintInput>

      <StyledButton
        className="FIE_Inpaint-tool-button"
        size="sm"
        color={color}
        onClick={triggerInpaint}
      >
        {t('inpaintToolDo')}
      </StyledButton>
      {/* 
      <StyledButton
        className="FIE_Inpaint-tool-button"
        size="sm"
        color={color}
        onClick={triggerInpaint2}
      >
        {t('inpaintToolDo')}
      </StyledButton>

      <img src={originalImage.src} width={200}></img>
      <img src={mask} width={200}></img> */}

    </StyledInpaintWrapper>

  );
};

export default Inpaint;
