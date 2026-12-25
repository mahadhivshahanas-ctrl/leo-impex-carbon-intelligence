
import { useEffect } from "react";

interface StaffLoginProps {
  onSignedIn: () => void;
}

export default function StaffLogin({ onSignedIn }: StaffLoginProps) {
  useEffect(() => {
    onSignedIn();
  }, [onSignedIn]);

  return null;
}
