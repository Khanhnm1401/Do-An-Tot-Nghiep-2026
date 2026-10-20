import axios from 'axios';

const base = import.meta.env.VITE_API_URL || '/api';

export const uploadApi = {
  files: async (fileList) => {
    const form = new FormData();
    const files = Array.isArray(fileList) ? fileList : [fileList];
    files.forEach((f) => form.append('files', f));
    const token = localStorage.getItem('token');
    try {
      const res = await axios.post(`${base}/admin/upload`, form, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
          'Content-Type': 'multipart/form-data',
        },
      });
      return res.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || error.message || 'Upload thất bại',
      );
    }
  },
};
