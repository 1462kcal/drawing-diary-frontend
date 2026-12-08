import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRoom } from "../../../api/room";

// 새 그림일기(Room) 생성 후 Room 페이지로 이동
export function useCreateDiary() {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  const createDiary = async () => {
    if (creating) return;

    try {
      setCreating(true);

      const { roomId } = await createRoom();

      navigate(`/room/${roomId}`);
    } catch (error) {
      console.error("Room 생성 실패:", error);

      alert(
        error instanceof Error ? error.message : "그림일기를 만들 수 없습니다.",
      );
    } finally {
      setCreating(false);
    }
  };

  return { creating, createDiary };
}
