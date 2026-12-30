/** External Dependencies */
import React, { useCallback, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

/** Internal Dependencies */
import { useAnnotation, useStore } from 'hooks';
import { TOOLS_IDS } from 'utils/constants';
import AnnotationOptions from 'components/common/AnnotationOptions';
import getPointerOffsetPositionBoundedToObject from 'utils/getPointerOffsetPositionBoundedToObject';
import randomId from 'utils/randomId';
import { SELECT_ANNOTATION, SET_ANNOTATION } from 'actions';
import getElemDocumentCoords from 'utils/getElemDocumentCoords';

const eventsOptions = {
  passive: true,
};

const InpaintOptions = ({ t }) => {
  const { dispatch, designLayer, previewGroup, config } = useStore();
  const [Inpaint, saveInpaintDebounced, saveInpaintNoDebounce] = useAnnotation(
    {
      ...config.annotationsCommon,
      ...config[TOOLS_IDS.INPAINT],
      name: TOOLS_IDS.INPAINT,
    },
    false,
  );

  const canvasRef = useRef(null);
  const updatedInpaint = useRef({
    points: [],
    moved: false,
    id: '',
  });

  const getPointerPosition = useCallback(() => {
    const canvasBoundingRect = getElemDocumentCoords(canvasRef.current.content);
    const pos = getPointerOffsetPositionBoundedToObject(
      previewGroup,
      canvasBoundingRect,
    );

    return [
      pos.offsetX - (designLayer.attrs.xPadding || 0),
      pos.offsetY - (designLayer.attrs.yPadding || 0),
    ];
  }, [designLayer]);

  const handlePointerMove = useCallback(() => {
    if (!updatedInpaint.current.moved) {
      updatedInpaint.current = {
        moved: true,
        id: randomId(TOOLS_IDS.INPAINT),
        points: [...updatedInpaint.current.points, ...getPointerPosition()],
      };

      saveInpaintNoDebounce({
        id: updatedInpaint.current.id,
        name: TOOLS_IDS.INPAINT,
        points: updatedInpaint.current.points,
      });
    } else {
      updatedInpaint.current.points = updatedInpaint.current.points.concat(
        getPointerPosition(),
      );

      dispatch({
        type: SET_ANNOTATION,
        payload: {
          id: updatedInpaint.current.id,
          points: updatedInpaint.current.points,
          dismissHistory: true,
        },
      });
    }
  }, [getPointerPosition]);

  const handlePointerUp = useCallback(() => {
    if (updatedInpaint.current.id && config[TOOLS_IDS.INPAINT].selectAnnotationAfterDrawing) { 
      dispatch({
        type: SELECT_ANNOTATION,
        payload: {
          annotationId: updatedInpaint.current.id,
        },
      });
    }

    updatedInpaint.current = null;
    canvasRef.current.off('mousemove touchmove', handlePointerMove);
    canvasRef.current.off('mouseleave touchcancel', handlePointerUp);
    document.removeEventListener('mouseup', handlePointerUp, eventsOptions);
    document.removeEventListener('touchend', handlePointerUp, eventsOptions);
    document.removeEventListener('mouseleave', handlePointerUp, eventsOptions);
    document.removeEventListener('touchcancel', handlePointerUp, eventsOptions);
  }, [handlePointerMove]);

  const handlePointerDown = useCallback(
    (e) => {
      if (e.target.attrs.draggable) {
        return;
      }
      e.evt.preventDefault();

      updatedInpaint.current = { points: getPointerPosition() };

      canvasRef.current.on('mousemove touchmove', handlePointerMove);
      canvasRef.current.on('mouseleave touchcancel', handlePointerUp);
      document.addEventListener('mouseup', handlePointerUp, eventsOptions);
      document.addEventListener('touchend', handlePointerUp, eventsOptions);
      document.addEventListener('mouseleave', handlePointerUp, eventsOptions);
      document.addEventListener('touchcancel', handlePointerUp, eventsOptions);
    },
    [getPointerPosition, handlePointerMove, handlePointerUp],
  );

  useEffect(() => {
    canvasRef.current = designLayer?.getStage();
    if (canvasRef.current) {
      canvasRef.current.on('mousedown touchstart', handlePointerDown);
    }

    return () => {
      if (canvasRef.current) {
        canvasRef.current.off('mousedown touchstart', handlePointerDown);
      }
    };
  }, [designLayer]);

  return (
    <AnnotationOptions
      className="FIE_Inpaint-tool-options"
      annotation={Inpaint}
      updateAnnotation={saveInpaintDebounced}
      t={t}
      hidePositionField
      hideFillOption
    />
  );
};

InpaintOptions.propTypes = {
  t: PropTypes.func.isRequired,
};

export default InpaintOptions;
