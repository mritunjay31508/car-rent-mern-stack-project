const VehicleOwner = require('../models/VehicleOwner');

// ✅ GET Vehicle Owner Profile
exports.getProfile = async (req, res) => {
  try {
    const owner = await VehicleOwner.findById(req.user.userId);

    if (!owner) {
      return res.status(404).json({ message: 'Vehicle Owner not found' });
    }

    res.json(owner);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching profile', err });
  }
};

// ✅ UPDATE Vehicle Owner Profile
exports.updateProfile = async (req, res) => {
  try {
    const { fullname, address, aadhar, city, state, pincode } = req.body;

    const updated = await VehicleOwner.findByIdAndUpdate(
      req.user.userId,
      { fullname, address, aadhar, city, state, pincode },
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Error updating profile', err });
  }
};

// ✅ GET All Vehicle Owners
exports.getAllVehicleOwners = async (req, res) => {
  try {
    const owners = await VehicleOwner.find()
      .populate("locationid", "locationname")
      .populate("postcars", "catid vehicleownerid cartitle carvehicleno postdate price variant driverstatus registrationyear");

    res.status(200).json(owners);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching vehicle owners', error });
  }
};

// ✅ CREATE New Vehicle Owner
exports.createVehicleOwner = async (req, res) => {
  const { emailid, password, fullname, mobileno, dateofbirth, locationid, address, postcars } = req.body;

  try {
    const newOwner = new VehicleOwner({
      emailid,
      password,
      fullname,
      mobileno,
      dateofbirth,
      locationid,
      address,
      postcars: postcars || []
    });

    await newOwner.save();
    res.status(201).json(newOwner);
  } catch (error) {
    res.status(500).json({ message: 'Error creating vehicle owner', error });
  }
};

// ✅ DELETE Vehicle Owner by ID
exports.deleteVehicleOwner = async (req, res) => {
  const { id } = req.params;

  try {
    const deleted = await VehicleOwner.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Vehicle owner not found' });
    }

    res.status(200).json({ message: 'Vehicle owner deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting vehicle owner', error });
  }
};

// ✅ UPDATE Vehicle Owner by ID (admin-level)
exports.updateVehicleOwner = async (req, res) => {
  const { id } = req.params;
  const { emailid, password, fullname, mobileno, dateofbirth, locationid, address, postcars } = req.body;

  try {
    const updated = await VehicleOwner.findByIdAndUpdate(
      id,
      {
        $set: {
          emailid,
          password,
          fullname,
          mobileno,
          dateofbirth,
          locationid,
          address,
          postcars: postcars || []
        }
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Vehicle owner not found' });
    }

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating vehicle owner', error });
  }
};

// Block or Unblock Vehicle Owner
exports.toggleVehicleOwnerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await VehicleOwner.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Vehicle owner not found' });
    }

    // ✅ Update status in UserRegistration also
    const userId = updated.userid;
    const User = require('../models/UserRegistration');
    await User.findByIdAndUpdate(userId, { status });

    res.status(200).json({
      message: `Vehicle owner ${status === 'blocked' ? 'blocked' : 'unblocked'} successfully`,
      owner: updated,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error toggling status', error: err.message });
  }
};
