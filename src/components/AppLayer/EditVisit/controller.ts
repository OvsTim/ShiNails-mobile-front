import {useAppDispatch, useAppSelector} from 'appRedux';

const useEditServiceController = () => {
  const dispatch = useAppDispatch();
  const editService = useAppSelector(state => state.data.editServices);
  const editAppointmentDate = useAppSelector(
    state => state.data.editAppointmentDate,
  );
  const editSelectedSpecialist = useAppSelector(
    state => state.data.editSelectedSpecialist,
  );

  return {
    editAppointmentDate,
    editSelectedSpecialist,
    editService,
  };
};

export default useEditServiceController;
