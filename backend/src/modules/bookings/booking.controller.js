import {
  getAllBookings,
  createBooking as createBookingService,
  updateBookingStatus as updateBookingStatusService,
  getAvailableServices
} from "./booking.service.js";

export const getBookings = async (req, res) => {
  try
  {
    const bookings = await getAllBookings(
      req.user.id,
      req.user.role
    );

    return res.status(200).json({
      success: true,
      bookings
    });
  } catch (error)
  {
    console.error("Error fetching bookings:", error);

    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode
            ? error.message
            : "Failed to retrieve bookings"
    });
  }
};

// export const createBooking = async (req, res) => {
//   try
//   {
//     const { eventId, providerServiceId, providerMessage } = req.body;
//     if (!eventId || !providerServiceId) {
//   return res.status(400).json({
//     success: false,
//     message: "eventId and providerServiceId are required"
//   });
// }

//     const booking = await createBookingService(
//       eventId,
//       providerServiceId,
//       providerMessage,
//       req.user.id
//     );

//     return res.status(201).json({
//       success: true,
//       message: "Booking created successfully",
//       booking
//     });
//   } catch (error)
//   {
//     console.error("Error creating booking:", error);

//     return res.status(error.statusCode || 500).json({
//       success: false,
//       message: error.statusCode
//         ? error.message
//         : "Failed to create booking"
//     });

//     // return res.status(500).json({
//     //   success: false,
//     //   message: "Failed to create booking"
//     // });
//   }
// };

export const createBooking = async (req, res) => {
  try
  {
    const { eventId, providerServiceId } = req.body;

    const message = req.body.message ?? (
      req.user.role === "PROVIDER"
        ? req.body.providerMessage
        : req.body.organizerMessage
    );

    if (
      typeof eventId !== "string" ||
      !eventId.trim() ||
      typeof providerServiceId !== "string" ||
      !providerServiceId.trim()
    )
    {
      return res.status(400).json({
        success: false,
        message: "eventId and providerServiceId are required"
      });
    }

    if (
      message != null &&
      (typeof message !== "string" || message.length > 1000)
    )
    {
      return res.status(400).json({
        success: false,
        message: "Message must be a string of at most 1000 characters"
      });
    }

    const booking = await createBookingService(
      eventId,
      providerServiceId,
      message,
      req.user.id,
      req.user.role
    );

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking
    });
  }
  catch (error)
  {
    console.error("Error creating booking:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to create booking"
    });
  }
};

// export const updateBookingStatus = async(req, res) =>{
//   try
//   {
//     const bookingId = req.params.id;
//     const {status, organizerMessage } = req.body;

//     if(!["ACCEPTED", "REJECTED"].includes(status)){
//       return res.status(400).json({
//         success: false,
//         message: "Status must be ACCEPTED or REJECTED"
//       });
//     }
//     const booking = await updateBookingStatusService(
//       bookingId,
//       status,
//       organizerMessage,
//       req.user.id
//     );
//     return res.status(200).json({
//       success: true,
//       message: "Booking status updated successfully",
//       booking
//     });
//   }catch (error)
//   {
//     console.error("Error updating booking status:", error);

//     return res.status(error.statusCode || 500).json({
//       success: false,
//       message: error.statusCode
//       ? error.message
//       : "Failed to update booking status"
//     });
//   }
// };
export const updateBookingStatus = async (req, res) => {
  try
  {
    const bookingId = req.params.id;
    const { status } = req.body;

    const message = req.body.message ?? (
      req.user.role === "ORGANIZER"
        ? req.body.organizerMessage
        : req.body.providerMessage
    );

    if (!["ACCEPTED", "REJECTED"].includes(status))
    {
      return res.status(400).json({
        success: false,
        message: "Status must be ACCEPTED or REJECTED"
      });
    }

    if (
      message != null &&
      (typeof message !== "string" || message.length > 1000)
    )
    {
      return res.status(400).json({
        success: false,
        message: "Message must be a string of at most 1000 characters"
      });
    }

    const booking = await updateBookingStatusService(
      bookingId,
      status,
      message,
      req.user.id,
      req.user.role
    );

    return res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      booking
    });
  }
  catch (error)
  {
    console.error("Error updating booking status:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to update booking status"
    });
  }
};

export const getBookingAvailableServices = async (req, res) => {
    try {
        const services = await getAvailableServices(req.user.id);

        return res.status(200).json({
            success: true,
            services
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to retrieve available services"
        });
    }
};
