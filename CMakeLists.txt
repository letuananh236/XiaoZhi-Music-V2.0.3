# For more information about build system see
# https://docs.espressif.com/projects/esp-idf/en/latest/api-guides/build-system.html
# The following five lines of boilerplate have to be in your project's
# CMakeLists in this exact order for cmake to work correctly
cmake_minimum_required(VERSION 3.16)

set(PROJECT_VER "2.0.3")

# Add this line to disable the specific warning
add_compile_options(-Wno-missing-field-initializers)

if(NOT DEFINED ENV{IDF_PATH})
    message(FATAL_ERROR "IDF_PATH environment variable is not set. "
                        "Please export IDF_PATH to the root of the ESP-IDF SDK before configuring the project.")
elseif(NOT EXISTS "$ENV{IDF_PATH}/tools/cmake/project.cmake")
    message(FATAL_ERROR "IDF_PATH ('$ENV{IDF_PATH}') does not contain tools/cmake/project.cmake. "
                        "Ensure ESP-IDF is installed correctly and IDF_PATH points to its root directory.")
endif()

include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(xiaozhi)

