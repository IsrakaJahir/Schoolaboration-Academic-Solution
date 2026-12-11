<?php
require_once __DIR__ . '/db_connection.php';



$conn = db();



if(isset($_POST['add_course'])&& isset($_FILES['file'])){


    $course_id = $_POST['c_id'];
    $course_name= $_POST['c_name'];
    // $file = $_POST['file'];
    // keep only a safe base name and add a unique prefix so uploads cannot overwrite or escape the folder
    $file_name = uniqid('', true) . '_' . preg_replace('/[^A-Za-z0-9._-]/', '_', basename($_FILES['file']['name']));
    $file_tmp = $_FILES['file']['tmp_name'];
    $upload_directory = "images/admin_image/"; // Replace with your desired directory path
    $file_path = $upload_directory . $file_name;
    if (move_uploaded_file($file_tmp, $file_path)) {

        $stmt = mysqli_prepare($conn, "INSERT INTO course_out (course_id, course_name, course_pic) VALUES (?, ?, ?)");
        mysqli_stmt_bind_param($stmt, "sss", $course_id, $course_name, $file_path);
        $upload = mysqli_stmt_execute($stmt);

        if($upload){

            $message[] = 'course added successfully';
        }
        else{
            $message[] = 'could not add the course';
        }
    }

};


header("Location: add_course.php");
    exit();
?>