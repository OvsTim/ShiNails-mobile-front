import {useCallback, useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getBookingSlotsRequest} from 'appRedux/thunks';
import dayjs from 'dayjs';

const useSelectDateTimeController = () => {
  const dispatch = useAppDispatch();
  const selectedSpecialist = useAppSelector(
    state => state.data.selectedSpecialist,
  );

  const [slots, setSlots] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (!selectedSpecialist) {
        return;
      }

      dispatch(
        getBookingSlotsRequest({
          date: dayjs(new Date()).format('YYYY-MM-DD'),
          specialistId: selectedSpecialist.id,
          totalDuration: 60,
        }),
      )
        .then(unwrapResult)
        .then(res=>{
          setSlots(res.slots);
        });
    }, [dispatch, selectedSpecialist]),
  );

  return {
    slots
  }
};

export default useSelectDateTimeController;
