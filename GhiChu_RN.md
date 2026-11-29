cac thu vien:



npm install @react-navigation/native

npx expo install react-native-screens react-native-safe-area-context

npm install @react-navigation/native-stack @react-navigation/bottom-tabs

npx expo install @reduxjs/toolkit react-redux axios react-native-safe-area-context @react-navigation/native @react-navigation/native-stack react-native-screens

npx expo install @tanstack/react-query

npx expo install @react-navigation/bottom-tabs

npm install @react-native-picker/picker --save

npx expo install @expo/vector-icons

npm install @react-native-async-storage/async-storage



* **createAsyncThunk**

1\. createAsyncThunk tự tạo ra 3 action: pending, fulfilled, rejected.

2\. Khi bạn gọi dispatch(fetchTour()), Redux Toolkit tự dispatch các action tương ứng theo quá trình gọi API.

3\. Reducer đã đăng ký xử lý action nào bằng addCase() thì sẽ thực thi hàm xử lý của action đó.

4\. State được cập nhật và Component nhận dữ liệu mới thông qua useSelector.



* **Security**
1. Spring Security có Filter Chain riêng, xử lý request trước khi request đến Spring MVC. Vì vậy, cần cung cấp cấu hình CORS cho cả Security Filter Chain.

